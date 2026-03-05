"""
LeadLens — Lead Schemas.

Pydantic schemas for lead-related requests and responses.
"""

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class TagEmbedded(BaseModel):
    """Minimal tag info embedded in lead responses."""
    id: uuid.UUID
    name: str
    color: str

    model_config = {"from_attributes": True}


class ListEmbedded(BaseModel):
    """Minimal list info embedded in lead responses."""
    id: uuid.UUID
    name: str
    color: str

    model_config = {"from_attributes": True}


class LeadResponse(BaseModel):
    """Lead data returned in API responses."""
    id: uuid.UUID
    instagram_user_id: int
    username: str
    full_name: str | None = None
    profile_pic_url: str | None = None
    bio: str | None = None
    external_url: str | None = None
    is_verified: bool = False
    is_private: bool = False
    is_business: bool = False
    account_category: str | None = None
    follower_count: int | None = None
    following_count: int | None = None
    media_count: int | None = None
    email_from_bio: str | None = None
    phone_from_bio: str | None = None
    whatsapp_link: str | None = None
    country: str | None = None
    city: str | None = None
    bio_language: str | None = None
    content_niche: str | None = None
    engagement_rate: float | None = None
    avg_likes: int | None = None
    avg_comments: int | None = None
    lead_score: int = 0
    lead_status: str = "new"
    data_completeness: int = 0
    data_source: str | None = None
    first_collected_at: datetime | None = None
    last_enriched_at: datetime | None = None
    created_at: datetime
    tags: list[TagEmbedded] = []
    lists: list[ListEmbedded] = []

    model_config = {"from_attributes": True}


class LeadTableRow(BaseModel):
    """Lighter lead schema for table views (fewer fields)."""
    id: uuid.UUID
    instagram_user_id: int
    username: str
    full_name: str | None = None
    profile_pic_url: str | None = None
    follower_count: int | None = None
    email_from_bio: str | None = None
    phone_from_bio: str | None = None
    country: str | None = None
    content_niche: str | None = None
    engagement_rate: float | None = None
    lead_score: int = 0
    lead_status: str = "new"
    data_completeness: int = 0
    created_at: datetime
    tags: list[TagEmbedded] = []

    model_config = {"from_attributes": True}


class CreateLeadRequest(BaseModel):
    """Create a lead manually."""
    username: str = Field(..., min_length=1, max_length=255)
    instagram_user_id: int | None = None
    full_name: str | None = None
    bio: str | None = None
    external_url: str | None = None
    profile_pic_url: str | None = None
    follower_count: int | None = None
    following_count: int | None = None
    media_count: int | None = None
    is_business: bool = False
    is_verified: bool = False
    email_from_bio: str | None = None
    phone_from_bio: str | None = None
    country: str | None = None
    city: str | None = None
    content_niche: str | None = None
    data_source: str | None = "manual"


class UpdateLeadRequest(BaseModel):
    """Update lead fields (partial)."""
    lead_status: str | None = None
    full_name: str | None = None
    bio: str | None = None
    email_from_bio: str | None = None
    phone_from_bio: str | None = None
    country: str | None = None
    city: str | None = None
    content_niche: str | None = None
    external_url: str | None = None


class BulkActionRequest(BaseModel):
    """Bulk action on multiple leads."""
    lead_ids: list[uuid.UUID]
    action: str  # change_status, add_tags, add_to_list, delete
    params: dict = {}


class AddTagsRequest(BaseModel):
    """Add tags to a lead."""
    tag_ids: list[uuid.UUID]
