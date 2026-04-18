"""AES-256-GCM encryption for candidate audio stored at rest."""

import os
from binascii import Error as BinasciiError

from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def _load_aes_key_from_hex(key_hex: str) -> bytes:
    key = bytes.fromhex(key_hex.strip())
    if len(key) not in (16, 24, 32):
        raise ValueError("AES key must be 16, 24, or 32 bytes (32 for AES-256).")
    return key


def encrypt_bytes_aes_gcm(plaintext: bytes, key: bytes) -> bytes:
    """
    Encrypt plaintext with AES-GCM.

    Returns: nonce (12 bytes) || ciphertext (includes auth tag).
    """
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, plaintext, associated_data=None)
    return nonce + ciphertext


def get_encryption_key() -> bytes:
    """Load AES key from ENCRYPTION_KEY environment variable (64 hex chars = 256-bit)."""
    raw = os.environ.get("ENCRYPTION_KEY", "").strip()
    if not raw:
        raise RuntimeError(
            "ENCRYPTION_KEY is not set. Generate a 32-byte key as hex, e.g.: "
            "python -c \"import secrets; print(secrets.token_hex(32))\""
        )
    try:
        return _load_aes_key_from_hex(raw)
    except (ValueError, BinasciiError) as exc:
        raise RuntimeError(
            "ENCRYPTION_KEY must be a 64-character hex string (256 bits) for AES-256-GCM."
        ) from exc
