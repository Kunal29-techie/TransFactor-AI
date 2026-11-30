FROM python:3.10-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download ESM2 weights at BUILD time (not runtime) so Render never
# needs network access to Meta CDN when the container starts.
# Weights are cached in the default torch hub cache dir (~/.cache/torch/hub).
RUN python -c "\
import torch, esm, os; \
print('[Docker Build] Pre-downloading ESM2 weights...'); \
model, alphabet = esm.pretrained.esm2_t12_35M_UR50D(); \
print('[Docker Build] ESM2 weights downloaded and cached successfully.'); \
"

# Copy application files
COPY . .

# Environment variable for port (Render uses 10000 by default, fallback to 8000)
ENV PORT=8000
EXPOSE 8000 10000

# Start FastAPI application dynamically binding to $PORT provided by host
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
