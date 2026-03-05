"""
LeadLens — Auth Service.

Business logic for user registration, login, and token management.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import AuthenticationError, DuplicateError, NotFoundError
from app.models.user import User
from app.utils import hash_password, verify_password, create_access_token, create_refresh_token


async def register_user(
    db: AsyncSession,
    email: str,
    password: str,
    full_name: str,
) -> User:
    """Register a new user. Raises DuplicateError if email exists."""
    # Check for existing user
    stmt = select(User).where(User.email == email)
    result = await db.execute(stmt)
    existing = result.scalar_one_or_none()
    if existing:
        raise DuplicateError("User", "email")

    # Create user
    user = User(
        email=email,
        password_hash=hash_password(password),
        full_name=full_name,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)
    return user


async def authenticate_user(
    db: AsyncSession,
    email: str,
    password: str,
) -> User:
    """Authenticate user by email and password. Raises AuthenticationError on failure."""
    stmt = select(User).where(User.email == email)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user or not verify_password(password, user.password_hash):
        raise AuthenticationError("Invalid email or password")

    # Update last login
    user.last_login_at = datetime.now(timezone.utc)
    await db.flush()

    return user


def create_tokens(user_id: uuid.UUID) -> dict[str, str]:
    """Create access and refresh token pair for a user."""
    token_data = {"sub": str(user_id)}
    return {
        "access_token": create_access_token(token_data),
        "refresh_token": create_refresh_token(token_data),
    }


async def get_user_by_id(db: AsyncSession, user_id: uuid.UUID) -> User | None:
    """Get a user by their ID."""
    stmt = select(User).where(User.id == user_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()
