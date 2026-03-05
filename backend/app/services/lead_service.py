"""
LeadLens — Lead Service.

Business logic for lead CRUD, filtering, and bulk actions.
"""

import math
import uuid
from datetime import datetime

from sqlalchemy import func, select, or_, text, update, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.exceptions import http_404, http_409
from app.models.lead import Lead, LeadStatus
from app.models.tag import LeadTag
from app.models.list import ListLead


async def list_leads(
    db: AsyncSession,
    user_id: uuid.UUID,
    *,
    page: int = 1,
    per_page: int = 25,
    search: str | None = None,
    status: list[str] | None = None,
    tag_ids: list[uuid.UUID] | None = None,
    list_id: uuid.UUID | None = None,
    country: str | None = None,
    city: str | None = None,
    content_niche: str | None = None,
    has_email: bool | None = None,
    has_phone: bool | None = None,
    min_score: int | None = None,
    max_score: int | None = None,
    min_followers: int | None = None,
    max_followers: int | None = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
) -> dict:
    """List leads with pagination, filtering, and sorting."""

    base = select(Lead).where(
        Lead.collected_by == user_id,
        Lead.deleted_at.is_(None),
    )

    # Full-text search
    if search:
        ts = func.to_tsvector(
            text("'english'"),
            func.coalesce(Lead.username, "") + " " +
            func.coalesce(Lead.full_name, "") + " " +
            func.coalesce(Lead.bio, ""),
        )
        base = base.where(ts.match(search))

    # Filters
    if status:
        base = base.where(Lead.lead_status.in_([LeadStatus(s) for s in status]))
    if country:
        base = base.where(Lead.country == country)
    if city:
        base = base.where(Lead.city == city)
    if content_niche:
        base = base.where(Lead.content_niche == content_niche)
    if has_email is True:
        base = base.where(Lead.email_from_bio.isnot(None))
    if has_phone is True:
        base = base.where(Lead.phone_from_bio.isnot(None))
    if min_score is not None:
        base = base.where(Lead.lead_score >= min_score)
    if max_score is not None:
        base = base.where(Lead.lead_score <= max_score)
    if min_followers is not None:
        base = base.where(Lead.follower_count >= min_followers)
    if max_followers is not None:
        base = base.where(Lead.follower_count <= max_followers)

    # Filter by tag
    if tag_ids:
        base = base.where(
            Lead.id.in_(
                select(LeadTag.lead_id).where(LeadTag.tag_id.in_(tag_ids))
            )
        )

    # Filter by list
    if list_id:
        base = base.where(
            Lead.id.in_(
                select(ListLead.lead_id).where(ListLead.list_id == list_id)
            )
        )

    # Count
    count_q = select(func.count()).select_from(base.subquery())
    total = (await db.execute(count_q)).scalar() or 0

    # Sort
    sort_col = getattr(Lead, sort_by, Lead.created_at)
    order = sort_col.desc() if sort_order == "desc" else sort_col.asc()
    base = base.order_by(order)

    # Paginate
    offset = (page - 1) * per_page
    query = base.offset(offset).limit(per_page).options(
        selectinload(Lead.lead_tags).selectinload(LeadTag.tag),
    )
    result = await db.execute(query)
    leads = result.scalars().all()

    return {
        "data": leads,
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": math.ceil(total / per_page) if per_page else 0,
    }


async def get_lead(
    db: AsyncSession, lead_id: uuid.UUID, user_id: uuid.UUID
) -> Lead:
    """Get a single lead with all relations."""
    query = (
        select(Lead)
        .where(Lead.id == lead_id, Lead.collected_by == user_id, Lead.deleted_at.is_(None))
        .options(
            selectinload(Lead.lead_tags).selectinload(LeadTag.tag),
            selectinload(Lead.notes),
            selectinload(Lead.social_links),
            selectinload(Lead.list_leads),
        )
    )
    result = await db.execute(query)
    lead = result.scalar_one_or_none()
    if not lead:
        raise http_404("Lead not found")
    return lead


async def create_lead(
    db: AsyncSession, user_id: uuid.UUID, data: dict
) -> Lead:
    """Create a lead manually."""
    # Check duplicate
    if data.get("instagram_user_id"):
        existing = await db.execute(
            select(Lead).where(
                Lead.instagram_user_id == data["instagram_user_id"],
                Lead.collected_by == user_id,
                Lead.deleted_at.is_(None),
            )
        )
        if existing.scalar_one_or_none():
            raise http_409("A lead with this Instagram user ID already exists")

    lead = Lead(
        collected_by=user_id,
        **data,
    )
    db.add(lead)
    await db.commit()
    await db.refresh(lead)

    # Re-fetch with eager-loaded relationships to avoid MissingGreenlet
    return await get_lead(db, lead.id, user_id)


async def update_lead(
    db: AsyncSession, lead_id: uuid.UUID, user_id: uuid.UUID, data: dict
) -> Lead:
    """Partial update of a lead."""
    lead = await get_lead(db, lead_id, user_id)
    for key, value in data.items():
        if value is not None:
            setattr(lead, key, value)
    await db.commit()

    # Re-fetch with eager-loaded relationships to avoid MissingGreenlet
    return await get_lead(db, lead_id, user_id)


async def delete_lead(
    db: AsyncSession, lead_id: uuid.UUID, user_id: uuid.UUID
) -> None:
    """Soft-delete a lead."""
    lead = await get_lead(db, lead_id, user_id)
    lead.deleted_at = datetime.utcnow()
    await db.commit()


async def bulk_action(
    db: AsyncSession,
    user_id: uuid.UUID,
    lead_ids: list[uuid.UUID],
    action: str,
    params: dict,
) -> dict:
    """Perform bulk action on leads."""
    affected = 0

    if action == "change_status":
        new_status = params.get("status")
        if new_status:
            stmt = (
                update(Lead)
                .where(Lead.id.in_(lead_ids), Lead.collected_by == user_id)
                .values(lead_status=LeadStatus(new_status))
            )
            result = await db.execute(stmt)
            affected = result.rowcount

    elif action == "add_tags":
        tag_ids = params.get("tag_ids", [])
        for lead_id in lead_ids:
            for tag_id in tag_ids:
                existing = await db.execute(
                    select(LeadTag).where(
                        LeadTag.lead_id == lead_id, LeadTag.tag_id == tag_id
                    )
                )
                if not existing.scalar_one_or_none():
                    db.add(LeadTag(lead_id=lead_id, tag_id=tag_id, tagged_by=user_id))
                    affected += 1

    elif action == "add_to_list":
        target_list_id = params.get("list_id")
        if target_list_id:
            for lead_id in lead_ids:
                existing = await db.execute(
                    select(ListLead).where(
                        ListLead.list_id == target_list_id, ListLead.lead_id == lead_id
                    )
                )
                if not existing.scalar_one_or_none():
                    db.add(ListLead(list_id=target_list_id, lead_id=lead_id, added_by=user_id))
                    affected += 1

    elif action == "delete":
        stmt = (
            update(Lead)
            .where(Lead.id.in_(lead_ids), Lead.collected_by == user_id)
            .values(deleted_at=datetime.utcnow())
        )
        result = await db.execute(stmt)
        affected = result.rowcount

    await db.commit()
    return {"action": action, "affected": affected}
