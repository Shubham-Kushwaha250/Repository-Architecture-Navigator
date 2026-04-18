import os
import uuid
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from encryption import encrypt_bytes_aes_gcm, get_encryption_key

STORAGE_DIR = Path(__file__).resolve().parent / "storage" / "encrypted"
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Interview Rejection Analysis API", version="0.1.0")

_cors_origins = os.environ.get(
    "CORS_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/upload")
async def upload(audio: UploadFile = File(...)):
    """
    Receive audio from the client, AES-encrypt in memory, then persist ciphertext only.
    """
    if not audio.filename:
        raise HTTPException(status_code=400, detail="Missing filename.")

    raw_bytes = await audio.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Empty file.")

    try:
        key = get_encryption_key()
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    encrypted = encrypt_bytes_aes_gcm(raw_bytes, key)

    safe_stem = Path(audio.filename).name.replace("..", "_")
    out_name = f"{uuid.uuid4().hex}_{safe_stem}.enc"
    out_path = STORAGE_DIR / out_name
    out_path.write_bytes(encrypted)

    return {
        "message": "Audio received, encrypted, and stored.",
        "stored_as": out_name,
        "original_filename": audio.filename,
    }
