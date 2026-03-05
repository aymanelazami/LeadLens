"""
LeadLens — Symmetric Encryption Utilities.

Used for securely storing sensitive third-party credentials (like Instagram passwords) 
in the database using Fernet symmetric encryption.
"""

from cryptography.fernet import Fernet
from app.config import settings

def get_fernet() -> Fernet:
    """Initialize Fernet with the encryption key from config."""
    # Ensure the key is properly formatted as bytes
    key = settings.ENCRYPTION_KEY.encode('utf-8')
    return Fernet(key)

def encrypt_password(plain_password: str) -> str:
    """Encrypt a plaintext password using Fernet symmetric encryption."""
    if not plain_password:
        return ""
    f = get_fernet()
    # Fernet requires bytes
    encrypted_bytes = f.encrypt(plain_password.encode('utf-8'))
    # Return as string for db storage
    return encrypted_bytes.decode('utf-8')

def decrypt_password(encrypted_password: str) -> str:
    """Decrypt a Fernet-encrypted password back to plaintext."""
    if not encrypted_password:
        return ""
    f = get_fernet()
    # Decrypt and format back to string
    decrypted_bytes = f.decrypt(encrypted_password.encode('utf-8'))
    return decrypted_bytes.decode('utf-8')
