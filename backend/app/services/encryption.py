"""
LeadLens — Encryption Utility.

Uses Fernet symmetric encryption for storing API keys and Instagram passwords.
"""

from cryptography.fernet import Fernet, InvalidToken
from app.config import settings
import base64
import hashlib


def _get_fernet() -> Fernet:
    """Get a Fernet instance from the configured encryption key."""
    key = settings.ENCRYPTION_KEY
    # If the key isn't a valid Fernet key, derive one from it
    try:
        Fernet(key.encode() if isinstance(key, str) else key)
        return Fernet(key.encode() if isinstance(key, str) else key)
    except (ValueError, Exception):
        # Derive a valid Fernet key from the provided key
        derived = hashlib.sha256(key.encode()).digest()
        fernet_key = base64.urlsafe_b64encode(derived)
        return Fernet(fernet_key)


def encrypt_value(plaintext: str) -> str:
    """Encrypt a plaintext string and return the ciphertext as a string."""
    f = _get_fernet()
    return f.encrypt(plaintext.encode()).decode()


def decrypt_value(ciphertext: str) -> str:
    """Decrypt a ciphertext string and return the plaintext."""
    f = _get_fernet()
    try:
        return f.decrypt(ciphertext.encode()).decode()
    except InvalidToken:
        raise ValueError("Failed to decrypt value — invalid encryption key or corrupted data.")
