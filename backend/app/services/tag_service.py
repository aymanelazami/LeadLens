"""
LeadLens — Tag Service.

Business logic for tag CRUD and lead-tag associations.
"""

import uuid
from datetime import datetime

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import http_404, http_409
from app.models.tag import Tag, LeadTag


async def list_tags(db: AsyncSession, user_id: uuid.UUID) -> list[dict]:
    """Get all tags for a user with lead counts."""
    # Subquery for lead counts
    count_sq = (
        select(LeadTag.tag_id, func.count(LeadTag.id).label("lead_count"))
        .group_by(LeadTag.tag_id)
        .subquery()
    )

    result = await db.execute(
        select(Tag, func.coalesce(count_sq.c.lead_count, 0).label("lead_count"))
        .outerjoin(count_sq, Tag.id == count_sq.c.tag_id)
        .where(Tag.user_id == user_id, Tag.deleted_at.is_(None))
        .order_by(Tag.name)
    )
    rows = result.all()
    return [{"tag": row[0], "lead_count": row[1]} for row in rows]


async def create_tag(
    db: AsyncSession, user_id: uuid.UUID, name: str, color: str = "#6B7280"
) -> Tag:
    """Create a new tag."""
    # Check for duplicate name
    existing = await db.execute(
        select(Tag).where(
            Tag.user_id == user_id, Tag.name == name, Tag.deleted_at.is_(None)
        )
    )
    if existing.scalar_one_or_none():
        raise http_409(f"Tag '{name}' already exists")

    tag = Tag(user_id=user_id, name=name, color=color)
    db.add(tag)
    await db.commit()
    await db.refresh(tag)
    return tag


async def update_tag(
    db: AsyncSession, tag_id: uuid.UUID, user_id: uuid.UUID, data: dict
) -> Tag:
    """Update a tag's name or color."""
    result = await db.execute(
        select(Tag).where(Tag.id == tag_id, Tag.user_id == user_id, Tag.deleted_at.is_(None))
    )
    tag = result.scalar_one_or_none()
    if not tag:
        raise http_404("Tag not found")

    for key, value in data.items():
        if value is not None:
            setattr(tag, key, value)
    await db.commit()
    await db.refresh(tag)
    return tag


async def delete_tag(
    db: AsyncSession, tag_id: uuid.UUID, user_id: uuid.UUID
) -> None:
    """Soft-delete a tag."""
    result = await db.execute(
        select(Tag).where(Tag.id == tag_id, Tag.user_id == user_id, Tag.deleted_at.is_(None))
    )
    tag = result.scalar_one_or_none()
    if not tag:
        raise http_404("Tag not found")
    tag.deleted_at = datetime.utcnow()
    await db.commit()


async def add_tags_to_lead(
    db: AsyncSession,
    lead_id: uuid.UUID,
    tag_ids: list[uuid.UUID],
    user_id: uuid.UUID,
) -> int:
    """Add tags to a lead. Returns number of new associations created."""
    added = 0
    for tag_id in tag_ids:
        existing = await db.execute(
            select(LeadTag).where(LeadTag.lead_id == lead_id, LeadTag.tag_id == tag_id)
        )
        if not existing.scalar_one_or_none():
            db.add(LeadTag(lead_id=lead_id, tag_id=tag_id, tagged_by=user_id))
            added += 1
    await db.commit()
    return added


async def remove_tag_from_lead(
    db: AsyncSession, lead_id: uuid.UUID, tag_id: uuid.UUID
) -> None:
    """Remove a tag from a lead."""
    result = await db.execute(
        select(LeadTag).where(LeadTag.lead_id == lead_id, LeadTag.tag_id == tag_id)
    )
    assoc = result.scalar_one_or_none()
    if not assoc:
        raise http_404("Tag not associated with this lead")
    await db.delete(assoc)
    await db.commit()
