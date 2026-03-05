"""
LeadLens — Discovery Schemas.
"""

from pydantic import BaseModel, Field
from typing import Optional


class DiscoveryRunRequest(BaseModel):
    method: str = Field(..., description="Discovery method: hashtag, location, or username")
    query: str = Field(..., min_length=1, description="Search query")
    max_results: int = Field(30, ge=1, le=100, description="Max profiles to discover")
    ig_account_id: Optional[str] = Field(None, description="Instagram account ID to use (optional)")


class DiscoveryLeadResult(BaseModel):
    id: str
    username: str
    full_name: Optional[str] = None
    bio: Optional[str] = None
    follower_count: Optional[int] = None
    following_count: Optional[int] = None
    is_verified: bool = False
    is_business: bool = False
    profile_pic_url: Optional[str] = None
    email_from_bio: Optional[str] = None
    phone_from_bio: Optional[str] = None


class DiscoveryRunResponse(BaseModel):
    leads_found: int
    leads_new: int
    leads_updated: int
    leads: list[DiscoveryLeadResult]
