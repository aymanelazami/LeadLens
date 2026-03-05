"""
LeadLens — User Schemas.

Pydantic schemas for user-related responses.
"""

import uuid
from datetime import datetime
from pydantic import BaseModel, EmailStr


class UserResponse(BaseModel):
    """User data returned in API responses."""
    id: uuid.UUID
    email: EmailStr
    full_name: str
    avatar_url: str | None = None
    email_verified: bool = False
    role: str = "user"
    timezone: str = "UTC"
    last_login_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class UpdateUserRequest(BaseModel):
    """Update user profile request."""
    full_name: str | None = None
    timezone: str | None = None
    avatar_url: str | None = None


class ChangePasswordRequest(BaseModel):
    """Change password request."""
    current_password: str
    new_password: str
