from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import UserRegisterRequest, UserLoginRequest, UserOut, AuthResponse
from ..auth import hash_password, verify_password, create_access_token, get_current_user_optional

router = APIRouter()

@router.post('/register', response_model=AuthResponse)
def register(req: UserRegisterRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if not clean_email or '@' not in clean_email:
        raise HTTPException(status_code=400, detail="Invalid email address.")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    existing = db.query(User).filter(User.email == clean_email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists. Please log in.")

    pwd_hash, salt = hash_password(req.password)
    user = User(
        email=clean_email,
        password_hash=pwd_hash,
        salt=salt,
        full_name=req.full_name or clean_email.split('@')[0].capitalize(),
        institution=req.institution or "Research Laboratory"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return AuthResponse(token=token, user=UserOut.from_orm(user))

@router.post('/login', response_model=AuthResponse)
def login(req: UserLoginRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if not verify_password(req.password, user.password_hash, user.salt):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(user.id, user.email)
    return AuthResponse(token=token, user=UserOut.from_orm(user))

@router.get('/me', response_model=UserOut)
def get_me(user: User = Depends(get_current_user_optional)):
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return UserOut.from_orm(user)
