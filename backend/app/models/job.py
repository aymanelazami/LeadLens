"""
LeadLens — CollectionJob Model.
"""

import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class JobType(str, enum.Enum):
    DISCOVERY = "discovery"
    ENRICHMENT = "enrichment"
    REFETCH = "refetch"
    IMPORT = "import"
    EXPORT = "export"


class JobStatus(str, enum.Enum):
    QUEUED = "queued"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class CollectionJob(TimestampMixin, Base):
    __tablename__ = "collection_jobs"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    job_type: Mapped[JobType] = mapped_column(
        Enum(JobType, name="job_type", create_constraint=True),
        nullable=False,
        index=True,
    )
    status: Mapped[JobStatus] = mapped_column(
        Enum(JobStatus, name="job_status", create_constraint=True),
        default=JobStatus.QUEUED,
        server_default="QUEUED",
        index=True,
    )
    celery_task_id: Mapped[str | None] = mapped_column(String(255), nullable=True, index=True)
    configuration: Mapped[dict] = mapped_column(JSONB, default=dict, server_default="{}")
    progress_current: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    progress_total: Mapped[int | None] = mapped_column(Integer, nullable=True)
    leads_found: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    leads_updated: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    errors_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    error_log: Mapped[list] = mapped_column(JSONB, default=list, server_default="[]")
    search_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("searches.id", ondelete="SET NULL"),
        nullable=True,
    )
    scheduled_for: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="jobs")

    __table_args__ = (
        {"comment": "Tracks background job execution for discovery, enrichment, and import tasks."},
    )

    def __repr__(self) -> str:
        return f"<CollectionJob {self.job_type.value} status={self.status.value}>"
