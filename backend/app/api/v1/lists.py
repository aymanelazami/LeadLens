"""
LeadLens — Lists API Router.

CRUD for lead lists and membership management.
"""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.list import (
    ListResponse, CreateListRequest, UpdateListRequest, AddLeadsRequest,
)
from app.services import list_service, lead_service

router = APIRouter(prefix="/lists", tags=["Lists"])


@router.get("")
async def list_lists(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all lists for the current user."""
    rows = await list_service.list_lists(db, user.id)
    data = [
        {
            "id": row["list"].id,
            "name": row["list"].name,
            "description": row["list"].description,
            "color": row["list"].color,
            "is_smart": row["list"].is_smart,
            "lead_count": row["lead_count"],
            "created_at": row["list"].created_at,
            "updated_at": row["list"].updated_at,
        }
        for row in rows
    ]
    return {"success": True, "data": data}


@router.get("/{list_id}")
async def get_list(
    list_id: uuid.UUID,
    page: int = Query(1, ge=1),
    per_page: int = Query(25, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a list with its leads."""
    lead_list = await list_service.get_list(db, list_id, user.id)

    # Get leads in this list via lead_service
    leads_result = await lead_service.list_leads(
        db, user.id, page=page, per_page=per_page, list_id=list_id
    )

    return {
        "success": True,
        "data": {
            "list": {
                "id": lead_list.id,
                "name": lead_list.name,
                "description": lead_list.description,
                "color": lead_list.color,
                "is_smart": lead_list.is_smart,
                "created_at": lead_list.created_at,
                "updated_at": lead_list.updated_at,
            },
            "leads": {
                "data": leads_result["data"],
                "total": leads_result["total"],
                "page": leads_result["page"],
                "per_page": leads_result["per_page"],
                "pages": leads_result["pages"],
            },
        },
    }


@router.post("", status_code=201)
async def create_list(
    body: CreateListRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new list."""
    lead_list = await list_service.create_list(
        db, user.id, body.name, body.description, body.color
    )
    return {
        "success": True,
        "data": {
            "id": lead_list.id,
            "name": lead_list.name,
            "description": lead_list.description,
            "color": lead_list.color,
            "is_smart": lead_list.is_smart,
            "lead_count": 0,
            "created_at": lead_list.created_at,
            "updated_at": lead_list.updated_at,
        },
    }


@router.patch("/{list_id}")
async def update_list(
    list_id: uuid.UUID,
    body: UpdateListRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a list."""
    lead_list = await list_service.update_list(
        db, list_id, user.id, body.model_dump(exclude_none=True)
    )
    return {
        "success": True,
        "data": {
            "id": lead_list.id,
            "name": lead_list.name,
            "description": lead_list.description,
            "color": lead_list.color,
            "created_at": lead_list.created_at,
            "updated_at": lead_list.updated_at,
        },
    }


@router.delete("/{list_id}")
async def delete_list(
    list_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft-delete a list."""
    await list_service.delete_list(db, list_id, user.id)
    return {"success": True, "message": "List deleted"}


@router.post("/{list_id}/leads", status_code=201)
async def add_leads_to_list(
    list_id: uuid.UUID,
    body: AddLeadsRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Add leads to a list."""
    await list_service.get_list(db, list_id, user.id)
    added = await list_service.add_leads_to_list(db, list_id, body.lead_ids, user.id)
    return {"success": True, "message": f"{added} lead(s) added to list"}


@router.delete("/{list_id}/leads/{lead_id}")
async def remove_lead_from_list(
    list_id: uuid.UUID,
    lead_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a lead from a list."""
    await list_service.remove_lead_from_list(db, list_id, lead_id)
    return {"success": True, "message": "Lead removed from list"}
