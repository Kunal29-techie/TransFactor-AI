import os
import modal

# Define the Modal App
app = modal.App("transfactor-ai-backend")

# Build container image with dependencies and pre-cached ESM-2 weights
image = (
    modal.Image.debian_slim(python_version="3.10")
    .apt_install("build-essential", "curl", "ca-certificates")
    .pip_install(
        "fastapi",
        "uvicorn",
        "sqlalchemy",
        "pydantic",
        "python-multipart",
        "torch",
        "fair-esm",
        "biopython",
        "scikit-learn",
        "joblib",
        "numpy",
    )
    # Pre-download ESM-2 weights at image build time for fast cold starts
    .run_commands(
        "python -c \"import esm; print('[Modal Build] Caching ESM-2...'); esm.pretrained.esm2_t12_35M_UR50D(); print('[Modal Build] Done.')\""
    )
    .add_local_dir("app", remote_path="/root/app")
)

# Persistent volume for SQLite database and uploaded temp files
db_volume = modal.Volume.from_name("transfactor-data", create_if_missing=True)


@app.function(
    image=image,
    memory=2048,  # 2 GB RAM for PyTorch + ESM-2
    timeout=600,
    scaledown_window=300,
    volumes={"/data": db_volume},
)
@modal.concurrent(max_inputs=20)
@modal.asgi_app()
def fastapi_app():
    # Persist SQLite database inside the Modal Volume
    os.environ.setdefault("DATABASE_URL", "sqlite:////data/transfactor.db")

    # Optional: If you create a Modal Secret named 'transfactor-smtp', its env vars
    # (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM) will be picked up automatically.
    from app.main import app as web_app

    return web_app
