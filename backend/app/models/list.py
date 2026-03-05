"""
LeadLens — LeadList and ListLead Models.
"""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class LeadList(TimestampMixin, Base):
    __tablename__ = "lists"

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    color: Mapped[str] = mapped_column(String(7), default="#3B82F6", server_default="#3B82F6")
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    is_smart: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    smart_filter: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="lists")
    list_leads = relationship("ListLead", back_populates="lead_list", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<LeadList {self.name}>"


class ListLead(Base):
    __tablename__ = "list_leads"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=func.gen_random_uuid(),
    )
    list_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("lists.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lead_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("leads.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    added_by: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    lead_list = relationship("LeadList", back_populates="list_leads")
    list = relationship("LeadList", viewonly=True, lazy="joined")
    lead = relationship("Lead", back_populates="list_leads")

    __table_args__ = (
        UniqueConstraint("list_id", "lead_id", name="uq_list_lead"),
    )

    def __repr__(self) -> str:
        return f"<ListLead list={self.list_id} lead={self.lead_id}>"
