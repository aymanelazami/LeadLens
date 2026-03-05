"""
LeadLens — List Service.

Business logic for lead list CRUD and membership management.
"""

import uuid
from datetime import datetime

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import http_404, http_409
from app.models.list import LeadList, ListLead


async def list_lists(db: AsyncSession, user_id: uuid.UUID) -> list[dict]:
    """Get all lists for a user with lead counts."""
    count_sq = (
        select(ListLead.list_id, func.count(ListLead.id).label("lead_count"))
        .group_by(ListLead.list_id)
        .subquery()
    )

    result = await db.execute(
        select(LeadList, func.coalesce(count_sq.c.lead_count, 0).label("lead_count"))
        .outerjoin(count_sq, LeadList.id == count_sq.c.list_id)
        .where(LeadList.user_id == user_id, LeadList.deleted_at.is_(None))
        .order_by(LeadList.created_at.desc())
    )
    rows = result.all()
    return [{"list": row[0], "lead_count": row[1]} for row in rows]


async def get_list(
    db: AsyncSession, list_id: uuid.UUID, user_id: uuid.UUID
) -> LeadList:
    """Get a single list."""
    result = await db.execute(
        select(LeadList).where(
            LeadList.id == list_id,
            LeadList.user_id == user_id,
            LeadList.deleted_at.is_(None),
        )
    )
    lead_list = result.scalar_one_or_none()
    if not lead_list:
        raise http_404("List not found")
    return lead_list


async def create_list(
    db: AsyncSession,
    user_id: uuid.UUID,
    name: str,
    description: str | None = None,
    color: str = "#3B82F6",
) -> LeadList:
    """Create a new list."""
    lead_list = LeadList(
        user_id=user_id,
        name=name,
        description=description,
        color=color,
    )
    db.add(lead_list)
    await db.commit()
    await db.refresh(lead_list)
    return lead_list


async def update_list(
    db: AsyncSession,
    list_id: uuid.UUID,
    user_id: uuid.UUID,
    data: dict,
) -> LeadList:
    """Update a list's name, description, or color."""
    lead_list = await get_list(db, list_id, user_id)
    for key, value in data.items():
        if value is not None:
            setattr(lead_list, key, value)
    await db.commit()
    await db.refresh(lead_list)
    return lead_list


async def delete_list(
    db: AsyncSession, list_id: uuid.UUID, user_id: uuid.UUID
) -> None:
    """Soft-delete a list."""
    lead_list = await get_list(db, list_id, user_id)
    lead_list.deleted_at = datetime.utcnow()
    await db.commit()


async def add_leads_to_list(
    db: AsyncSession,
    list_id: uuid.UUID,
    lead_ids: list[uuid.UUID],
    user_id: uuid.UUID,
) -> int:
    """Add leads to a list. Returns number added."""
    added = 0
    for lead_id in lead_ids:
        existing = await db.execute(
            select(ListLead).where(
                ListLead.list_id == list_id, ListLead.lead_id == lead_id
            )
        )
        if not existing.scalar_one_or_none():
            db.add(ListLead(list_id=list_id, lead_id=lead_id, added_by=user_id))
            added += 1
    await db.commit()
    return added


async def remove_lead_from_list(
    db: AsyncSession, list_id: uuid.UUID, lead_id: uuid.UUID
) -> None:
    """Remove a lead from a list."""
    result = await db.execute(
        select(ListLead).where(
            ListLead.list_id == list_id, ListLead.lead_id == lead_id
        )
    )
    assoc = result.scalar_one_or_none()
    if not assoc:
        raise http_404("Lead not in this list")
    await db.delete(assoc)
    await db.commit()
