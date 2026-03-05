"""
LeadLens — Tag Schemas.
"""

import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class TagResponse(BaseModel):
    id: uuid.UUID
    name: str
    color: str
    lead_count: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}


class CreateTagRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    color: str = Field(default="#6B7280", pattern=r"^#[0-9A-Fa-f]{6}$")


class UpdateTagRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=50)
    color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")
