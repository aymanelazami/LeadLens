"""
LeadLens — Search and SearchRun Models.
"""

import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class SearchMode(str, enum.Enum):
    DATABASE = "database"
    DISCOVERY = "discovery"


class SearchRunStatus(str, enum.Enum):
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Search(TimestampMixin, Base):
    __tablename__ = "searches"

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    filters: Mapped[dict] = mapped_column(JSONB, nullable=False)
    folder: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    last_run_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    run_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    results_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="searches")
    leads = relationship("Lead", back_populates="source_search")
    runs = relationship("SearchRun", back_populates="search", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Search {self.name}>"


class SearchRun(Base):
    __tablename__ = "search_runs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=func.gen_random_uuid(),
    )
    search_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("searches.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    filters_used: Mapped[dict] = mapped_column(JSONB, nullable=False)
    mode: Mapped[SearchMode] = mapped_column(
        Enum(SearchMode, name="search_mode", create_constraint=True),
        nullable=False,
    )
    results_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    new_leads_found: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[SearchRunStatus] = mapped_column(
        Enum(SearchRunStatus, name="search_run_status", create_constraint=True),
        nullable=False,
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    search = relationship("Search", back_populates="runs")

    __table_args__ = (
        {"comment": "Tracks individual executions of saved searches."},
    )

    def __repr__(self) -> str:
        return f"<SearchRun {self.id} mode={self.mode.value}>"
