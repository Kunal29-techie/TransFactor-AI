import hashlib
import hmac
import secrets
import json
import base64
import time
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from .database import get_db

SECRET_KEY = "transfactor-ai-secure-secret-key-plant-genomics-2026"
TOKEN_EXPIRATION_SECONDS = 30 * 24 * 3600  # 30 days session persistence

security = HTTPBearer(auto_error=False)

def hash_password(password: str) -> tuple[str, str]:
    """Generates a salt and securely hashes the password using PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    ).hex()
    return pwd_hash, salt

def verify_password(password: str, stored_hash: str, salt: str) -> bool:
    """Verifies a plain text password against stored hash and salt."""
    pwd_hash = hashlib.pbkdf2_hmac(
        'sha256',
        password.encode('utf-8'),
        salt.encode('utf-8'),
        100000
    ).hex()
    return hmac.compare_digest(pwd_hash, stored_hash)

def create_access_token(user_id: int, email: str) -> str:
    """Creates a signed, URL-safe session token valid for 30 days."""
    payload = {
        'sub': user_id,
        'email': email.strip().lower(),
        'exp': int(time.time()) + TOKEN_EXPIRATION_SECONDS,
        'iat': int(time.time())
    }
    payload_bytes = json.dumps(payload, separators=(',', ':')).encode('utf-8')
    payload_b64 = base64.urlsafe_b64encode(payload_bytes).decode('utf-8').rstrip('=')
    
    signature = hmac.new(
        SECRET_KEY.encode('utf-8'),
        payload_b64.encode('utf-8'),
        hashlib.sha256
    ).digest()
    sig_b64 = base64.urlsafe_b64encode(signature).decode('utf-8').rstrip('=')
    
    return f"{payload_b64}.{sig_b64}"

def verify_access_token(token: str) -> Optional[dict]:
    """Verifies signature and expiration of a session token."""
    try:
        parts = token.split('.')
        if len(parts) != 2:
            return None
        payload_b64, sig_b64 = parts
        
        expected_sig = hmac.new(
            SECRET_KEY.encode('utf-8'),
            payload_b64.encode('utf-8'),
            hashlib.sha256
        ).digest()
        expected_sig_b64 = base64.urlsafe_b64encode(expected_sig).decode('utf-8').rstrip('=')
        
        if not hmac.compare_digest(sig_b64, expected_sig_b64):
            return None
            
        rem = len(payload_b64) % 4
        if rem > 0:
            payload_b64 += '=' * (4 - rem)
            
        payload = json.loads(base64.urlsafe_b64decode(payload_b64).decode('utf-8'))
        
        if payload.get('exp', 0) < time.time():
            return None  # Expired
            
        return payload
    except Exception:
        return None

def get_current_user_optional(
    auth: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
):
    """Returns current user from token if provided, else None."""
    if not auth or not auth.credentials:
        return None
    payload = verify_access_token(auth.credentials)
    if not payload:
        return None
    from .models import User
    user = db.query(User).filter(User.id == payload.get('sub')).first()
    return user
