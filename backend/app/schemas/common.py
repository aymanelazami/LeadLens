"""
LeadLens — Common Schemas.

Shared response wrappers, pagination, and base schemas.
"""

from typing import Any, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    """Standard API response wrapper."""
    success: bool = True
    data: T | None = None
    error: str | None = None


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response with metadata."""
    success: bool = True
    data: list[T] = []
    total: int = 0
    page: int = 1
    per_page: int = 25
    pages: int = 0


class MessageResponse(BaseModel):
    """Simple message response."""
    success: bool = True
    message: str
