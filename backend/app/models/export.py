"""
LeadLens — ExportHistory Model.
"""

import enum
import uuid
from datetime import datetime

from sqlalchemy import ARRAY, BigInteger, DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class ExportSourceType(str, enum.Enum):
    ALL_LEADS = "all_leads"
    FILTERED = "filtered"
    LIST = "list"


class ExportFormat(str, enum.Enum):
    CSV = "csv"
    XLSX = "xlsx"
    JSON = "json"


class ExportHistory(Base):
    __tablename__ = "export_history"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=func.gen_random_uuid(),
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    source_type: Mapped[ExportSourceType] = mapped_column(
        Enum(ExportSourceType, name="export_source_type", create_constraint=True),
        nullable=False,
    )
    source_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    format: Mapped[ExportFormat] = mapped_column(
        Enum(ExportFormat, name="export_format", create_constraint=True),
        nullable=False,
    )
    columns_included: Mapped[list | None] = mapped_column(ARRAY(Text), nullable=True)
    row_count: Mapped[int] = mapped_column(Integer, nullable=False)
    file_size_bytes: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
    )

    # Relationships
    user = relationship("User", back_populates="exports")

    def __repr__(self) -> str:
        return f"<ExportHistory {self.format.value} rows={self.row_count}>"
