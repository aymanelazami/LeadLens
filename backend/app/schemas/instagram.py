"""
LeadLens — Instagram Account Schemas.
"""

from datetime import date, datetime
import uuid
from pydantic import BaseModel, Field

from app.models.instagram import IGAccountStatus

class InstagramAccountBase(BaseModel):
    ig_username: str = Field(..., max_length=255)

class InstagramAccountCreate(InstagramAccountBase):
    # This comes from the client in plaintext
    ig_password: str = Field(..., max_length=1024)
    notes: str | None = None

class InstagramAccountUpdate(BaseModel):
    is_active: bool | None = None
    daily_action_limit: int | None = None
    notes: str | None = None

class InstagramAccountResponse(InstagramAccountBase):
    id: uuid.UUID
    user_id: uuid.UUID
    is_active: bool
    daily_action_limit: int
    actions_today: int
    last_action_reset: date | None
    last_login_at: datetime | None
    last_challenge_at: datetime | None
    status: IGAccountStatus
    notes: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
