"""
LeadLens — Tags API Router.

CRUD for user tags.
"""

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.tag import TagResponse, CreateTagRequest, UpdateTagRequest
from app.services import tag_service

router = APIRouter(prefix="/tags", tags=["Tags"])


@router.get("")
async def list_tags(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all tags for the current user."""
    rows = await tag_service.list_tags(db, user.id)
    data = [
        {
            "id": row["tag"].id,
            "name": row["tag"].name,
            "color": row["tag"].color,
            "lead_count": row["lead_count"],
            "created_at": row["tag"].created_at,
        }
        for row in rows
    ]
    return {"success": True, "data": data}


@router.post("", status_code=201)
async def create_tag(
    body: CreateTagRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new tag."""
    tag = await tag_service.create_tag(db, user.id, body.name, body.color)
    return {
        "success": True,
        "data": {
            "id": tag.id,
            "name": tag.name,
            "color": tag.color,
            "lead_count": 0,
            "created_at": tag.created_at,
        },
    }


@router.patch("/{tag_id}")
async def update_tag(
    tag_id: uuid.UUID,
    body: UpdateTagRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a tag."""
    tag = await tag_service.update_tag(
        db, tag_id, user.id, body.model_dump(exclude_none=True)
    )
    return {
        "success": True,
        "data": {
            "id": tag.id,
            "name": tag.name,
            "color": tag.color,
            "created_at": tag.created_at,
        },
    }


@router.delete("/{tag_id}")
async def delete_tag(
    tag_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft-delete a tag."""
    await tag_service.delete_tag(db, tag_id, user.id)
    return {"success": True, "message": "Tag deleted"}
