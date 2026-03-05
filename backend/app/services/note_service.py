"""
LeadLens — Note Service.

Business logic for lead notes.
"""

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.exceptions import http_404
from app.models.lead_notes import LeadNote


async def list_notes(db: AsyncSession, lead_id: uuid.UUID) -> list[LeadNote]:
    """Get all notes for a lead, newest first."""
    result = await db.execute(
        select(LeadNote)
        .where(LeadNote.lead_id == lead_id)
        .order_by(LeadNote.created_at.desc())
    )
    return list(result.scalars().all())


async def create_note(
    db: AsyncSession,
    lead_id: uuid.UUID,
    user_id: uuid.UUID,
    content: str,
) -> LeadNote:
    """Create a note on a lead."""
    note = LeadNote(lead_id=lead_id, user_id=user_id, content=content)
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return note


async def delete_note(
    db: AsyncSession, note_id: uuid.UUID, user_id: uuid.UUID
) -> None:
    """Delete a note (hard delete — notes don't have soft delete)."""
    result = await db.execute(
        select(LeadNote).where(LeadNote.id == note_id, LeadNote.user_id == user_id)
    )
    note = result.scalar_one_or_none()
    if not note:
        raise http_404("Note not found")
    await db.delete(note)
    await db.commit()
