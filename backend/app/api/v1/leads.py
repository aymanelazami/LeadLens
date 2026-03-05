"""
LeadLens — Leads API Router.

Full CRUD for leads, notes, and tag associations.
"""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.schemas.lead import (
    LeadResponse, LeadTableRow, CreateLeadRequest,
    UpdateLeadRequest, BulkActionRequest, AddTagsRequest,
)
from app.schemas.note import NoteResponse, CreateNoteRequest
from app.schemas.common import APIResponse, MessageResponse
from app.services import lead_service, note_service, tag_service

router = APIRouter(prefix="/leads", tags=["Leads"])


def _lead_to_table_row(lead) -> dict:
    """Convert a Lead ORM object to a table row dict with embedded tags."""
    data = {
        "id": lead.id,
        "instagram_user_id": lead.instagram_user_id,
        "username": lead.username,
        "full_name": lead.full_name,
        "profile_pic_url": lead.profile_pic_url,
        "follower_count": lead.follower_count,
        "email_from_bio": lead.email_from_bio,
        "phone_from_bio": lead.phone_from_bio,
        "country": lead.country,
        "content_niche": lead.content_niche,
        "engagement_rate": float(lead.engagement_rate) if lead.engagement_rate else None,
        "lead_score": lead.lead_score,
        "lead_status": lead.lead_status.value if hasattr(lead.lead_status, 'value') else lead.lead_status,
        "data_completeness": lead.data_completeness,
        "created_at": lead.created_at,
        "tags": [
            {"id": lt.tag_id, "name": lt.tag.name if hasattr(lt, 'tag') and lt.tag else "", "color": lt.tag.color if hasattr(lt, 'tag') and lt.tag else "#6B7280"}
            for lt in (lead.lead_tags or [])
            if hasattr(lt, 'tag') and lt.tag
        ],
    }
    return data


def _lead_to_response(lead) -> dict:
    """Convert a Lead ORM object to a full response dict."""
    data = {
        "id": lead.id,
        "instagram_user_id": lead.instagram_user_id,
        "username": lead.username,
        "full_name": lead.full_name,
        "profile_pic_url": lead.profile_pic_url,
        "bio": lead.bio,
        "external_url": lead.external_url,
        "is_verified": lead.is_verified,
        "is_private": lead.is_private,
        "is_business": lead.is_business,
        "account_category": lead.account_category,
        "follower_count": lead.follower_count,
        "following_count": lead.following_count,
        "media_count": lead.media_count,
        "email_from_bio": lead.email_from_bio,
        "phone_from_bio": lead.phone_from_bio,
        "whatsapp_link": lead.whatsapp_link,
        "country": lead.country,
        "city": lead.city,
        "bio_language": lead.bio_language,
        "content_niche": lead.content_niche,
        "engagement_rate": float(lead.engagement_rate) if lead.engagement_rate else None,
        "avg_likes": lead.avg_likes,
        "avg_comments": lead.avg_comments,
        "lead_score": lead.lead_score,
        "lead_status": lead.lead_status.value if hasattr(lead.lead_status, 'value') else lead.lead_status,
        "data_completeness": lead.data_completeness,
        "data_source": lead.data_source,
        "first_collected_at": lead.first_collected_at,
        "last_enriched_at": lead.last_enriched_at,
        "created_at": lead.created_at,
        "tags": [
            {"id": lt.tag_id, "name": lt.tag.name if hasattr(lt, 'tag') and lt.tag else "", "color": lt.tag.color if hasattr(lt, 'tag') and lt.tag else "#6B7280"}
            for lt in (lead.lead_tags or [])
            if hasattr(lt, 'tag') and lt.tag
        ],
        "lists": [
            {"id": ll.list_id, "name": ll.list.name if hasattr(ll, 'list') and ll.list else "", "color": ll.list.color if hasattr(ll, 'list') and ll.list else "#3B82F6"}
            for ll in (lead.list_leads or [])
            if hasattr(ll, 'list') and ll.list
        ],
    }
    return data


# ---- Lead CRUD ----

@router.get("")
async def list_leads(
    page: int = Query(1, ge=1),
    per_page: int = Query(25, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    country: Optional[str] = None,
    city: Optional[str] = None,
    content_niche: Optional[str] = None,
    has_email: Optional[bool] = None,
    has_phone: Optional[bool] = None,
    min_score: Optional[int] = None,
    max_score: Optional[int] = None,
    min_followers: Optional[int] = None,
    max_followers: Optional[int] = None,
    tag_ids: Optional[str] = None,
    list_id: Optional[uuid.UUID] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List leads with pagination and filtering."""
    # Parse comma-separated status and tag_ids
    status_list = status.split(",") if status else None
    tag_id_list = [uuid.UUID(t) for t in tag_ids.split(",")] if tag_ids else None

    result = await lead_service.list_leads(
        db, user.id,
        page=page, per_page=per_page,
        search=search, status=status_list,
        tag_ids=tag_id_list, list_id=list_id,
        country=country, city=city, content_niche=content_niche,
        has_email=has_email, has_phone=has_phone,
        min_score=min_score, max_score=max_score,
        min_followers=min_followers, max_followers=max_followers,
        sort_by=sort_by, sort_order=sort_order,
    )

    return {
        "success": True,
        "data": [_lead_to_table_row(lead) for lead in result["data"]],
        "total": result["total"],
        "page": result["page"],
        "per_page": result["per_page"],
        "pages": result["pages"],
    }


@router.get("/{lead_id}")
async def get_lead(
    lead_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single lead with full details."""
    lead = await lead_service.get_lead(db, lead_id, user.id)
    return {"success": True, "data": _lead_to_response(lead)}


@router.post("", status_code=201)
async def create_lead(
    body: CreateLeadRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a lead manually."""
    lead = await lead_service.create_lead(db, user.id, body.model_dump(exclude_none=True))
    return {"success": True, "data": _lead_to_table_row(lead)}


@router.patch("/{lead_id}")
async def update_lead(
    lead_id: uuid.UUID,
    body: UpdateLeadRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Partial update a lead."""
    lead = await lead_service.update_lead(
        db, lead_id, user.id, body.model_dump(exclude_none=True)
    )
    return {"success": True, "data": _lead_to_table_row(lead)}


@router.delete("/{lead_id}")
async def delete_lead(
    lead_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft-delete a lead."""
    await lead_service.delete_lead(db, lead_id, user.id)
    return {"success": True, "message": "Lead deleted"}


@router.post("/bulk")
async def bulk_action(
    body: BulkActionRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Perform bulk action on leads."""
    result = await lead_service.bulk_action(
        db, user.id, body.lead_ids, body.action, body.params
    )
    return {"success": True, "data": result}


# ---- Notes ----

@router.get("/{lead_id}/notes")
async def list_notes(
    lead_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all notes for a lead."""
    # Verify lead ownership
    await lead_service.get_lead(db, lead_id, user.id)
    notes = await note_service.list_notes(db, lead_id)
    return {
        "success": True,
        "data": [NoteResponse.model_validate(n).model_dump() for n in notes],
    }


@router.post("/{lead_id}/notes", status_code=201)
async def create_note(
    lead_id: uuid.UUID,
    body: CreateNoteRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Add a note to a lead."""
    await lead_service.get_lead(db, lead_id, user.id)
    note = await note_service.create_note(db, lead_id, user.id, body.content)
    return {"success": True, "data": NoteResponse.model_validate(note).model_dump()}


@router.delete("/{lead_id}/notes/{note_id}")
async def delete_note(
    lead_id: uuid.UUID,
    note_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a note."""
    await note_service.delete_note(db, note_id, user.id)
    return {"success": True, "message": "Note deleted"}


# ---- Tags on Leads ----

@router.post("/{lead_id}/tags", status_code=201)
async def add_tags_to_lead(
    lead_id: uuid.UUID,
    body: AddTagsRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Add tags to a lead."""
    await lead_service.get_lead(db, lead_id, user.id)
    added = await tag_service.add_tags_to_lead(db, lead_id, body.tag_ids, user.id)
    return {"success": True, "message": f"{added} tag(s) added"}


@router.delete("/{lead_id}/tags/{tag_id}")
async def remove_tag_from_lead(
    lead_id: uuid.UUID,
    tag_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a tag from a lead."""
    await tag_service.remove_tag_from_lead(db, lead_id, tag_id)
    return {"success": True, "message": "Tag removed"}
