"""
LeadLens — List Schemas.
"""

import uuid
from datetime import datetime
from pydantic import BaseModel, Field


class ListResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None = None
    color: str
    is_smart: bool = False
    lead_count: int = 0
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CreateListRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: str | None = None
    color: str = Field(default="#3B82F6", pattern=r"^#[0-9A-Fa-f]{6}$")


class UpdateListRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = None
    color: str | None = Field(default=None, pattern=r"^#[0-9A-Fa-f]{6}$")


class AddLeadsRequest(BaseModel):
    lead_ids: list[uuid.UUID]
