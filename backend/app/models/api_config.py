"""
LeadLens — ApiConfiguration and ApiUsageLog Models.
"""

import uuid
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class ApiConfiguration(TimestampMixin, Base):
    __tablename__ = "api_configurations"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    api_name: Mapped[str] = mapped_column(String(100), nullable=False)
    api_key_encrypted: Mapped[str] = mapped_column(Text, nullable=False)
    base_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    daily_limit: Mapped[int] = mapped_column(Integer, default=100, server_default="100")
    daily_usage: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    last_reset_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    rate_limit_per_minute: Mapped[int] = mapped_column(Integer, default=60, server_default="60")
    cost_per_call: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")
    total_spend: Mapped[float] = mapped_column(Numeric(10, 2), default=0, server_default="0")
    last_tested_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_test_success: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    extra_config: Mapped[dict] = mapped_column(JSONB, default=dict, server_default="{}")

    # Relationships
    user = relationship("User", back_populates="api_configurations")

    __table_args__ = (
        UniqueConstraint("user_id", "api_name", name="uq_user_api_name"),
    )

    def __repr__(self) -> str:
        return f"<ApiConfiguration {self.api_name}>"


class ApiUsageLog(Base):
    """
    Logs every external API call for cost tracking and debugging.
    Note: Consider partitioning by month on created_at for performance at scale.
    """
    __tablename__ = "api_usage_log"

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
    api_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    endpoint: Mapped[str] = mapped_column(String(500), nullable=False)
    request_params: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    response_status: Mapped[int] = mapped_column(Integer, nullable=False)
    response_time_ms: Mapped[int] = mapped_column(Integer, nullable=False)
    estimated_cost: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
    )

    def __repr__(self) -> str:
        return f"<ApiUsageLog {self.api_name} {self.endpoint}>"
