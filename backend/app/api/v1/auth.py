"""
LeadLens — Auth API Router.

Handles registration, login, logout, token refresh, and current user retrieval.
"""

from fastapi import APIRouter, Depends, Response, Request, Cookie
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.exceptions import http_400, http_401
from app.models.user import User
from app.schemas.auth import RegisterRequest, LoginRequest
from app.schemas.user import UserResponse
from app.schemas.common import APIResponse
from app.services.auth import register_user, authenticate_user, create_tokens
from app.utils import decode_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
async def register(
    request: RegisterRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Register a new user account."""
    try:
        user = await register_user(db, request.email, request.password, request.full_name)
    except Exception as e:
        if "already exists" in str(e):
            raise http_400("A user with this email already exists")
        raise

    tokens = create_tokens(user.id)

    # Set refresh token as httpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        secure=False,  # Set True in production with HTTPS
        samesite="lax",
        max_age=7 * 24 * 60 * 60,  # 7 days
        path="/api/v1/auth",
    )

    user_data = UserResponse.model_validate(user)

    return {
        "success": True,
        "data": {
            "user": user_data.model_dump(mode="json"),
            "access_token": tokens["access_token"],
            "token_type": "bearer",
        },
    }


@router.post("/login")
async def login(
    request: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Login with email and password."""
    try:
        user = await authenticate_user(db, request.email, request.password)
    except Exception:
        raise http_401("Invalid email or password")

    tokens = create_tokens(user.id)

    # Set refresh token as httpOnly cookie
    response.set_cookie(
        key="refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
        path="/api/v1/auth",
    )

    user_data = UserResponse.model_validate(user)

    return {
        "success": True,
        "data": {
            "user": user_data.model_dump(mode="json"),
            "access_token": tokens["access_token"],
            "token_type": "bearer",
        },
    }


@router.post("/logout")
async def logout(response: Response):
    """Logout — clear the refresh token cookie."""
    response.delete_cookie(
        key="refresh_token",
        path="/api/v1/auth",
    )
    return {"success": True, "message": "Logged out successfully"}


@router.post("/refresh")
async def refresh_token(
    response: Response,
    refresh_token: str | None = Cookie(None),
    db: AsyncSession = Depends(get_db),
):
    """Refresh access token using the refresh token from httpOnly cookie."""
    if not refresh_token:
        raise http_401("No refresh token provided")

    payload = decode_token(refresh_token)
    if payload is None or payload.get("type") != "refresh":
        raise http_401("Invalid or expired refresh token")

    from app.services.auth import get_user_by_id
    import uuid

    user_id = uuid.UUID(payload["sub"])
    user = await get_user_by_id(db, user_id)
    if user is None:
        raise http_401("User not found")

    tokens = create_tokens(user.id)

    # Set new refresh token cookie
    response.set_cookie(
        key="refresh_token",
        value=tokens["refresh_token"],
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
        path="/api/v1/auth",
    )

    return {
        "success": True,
        "data": {
            "access_token": tokens["access_token"],
            "token_type": "bearer",
        },
    }


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    """Get the currently authenticated user's profile."""
    user_data = UserResponse.model_validate(current_user)
    return {
        "success": True,
        "data": user_data.model_dump(mode="json"),
    }
