"""
LeadLens — FastAPI Dependencies.

Shared dependencies for route handlers (auth, database, etc.).
"""

import uuid
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.exceptions import http_401
from app.models.user import User
from app.services.auth import get_user_by_id
from app.utils import decode_token

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    FastAPI dependency — extracts and validates JWT from Authorization header.
    Returns the authenticated User or raises 401.
    """
    token = credentials.credentials
    payload = decode_token(token)

    if payload is None:
        raise http_401("Invalid or expired token")

    if payload.get("type") != "access":
        raise http_401("Invalid token type — use an access token")

    user_id_str = payload.get("sub")
    if not user_id_str:
        raise http_401("Invalid token payload")

    try:
        user_id = uuid.UUID(user_id_str)
    except ValueError:
        raise http_401("Invalid token payload")

    user = await get_user_by_id(db, user_id)
    if user is None:
        raise http_401("User not found")

    return user
