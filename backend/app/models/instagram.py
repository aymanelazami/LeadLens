"""
LeadLens — InstagramAccount Model.
"""

import enum
import uuid
from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, Enum, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class IGAccountStatus(str, enum.Enum):
    ACTIVE = "active"
    CHALLENGED = "challenged"
    DISABLED = "disabled"
    RATE_LIMITED = "rate_limited"


class InstagramAccount(TimestampMixin, Base):
    __tablename__ = "instagram_accounts"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    ig_username: Mapped[str] = mapped_column(String(255), nullable=False)
    ig_password_encrypted: Mapped[str] = mapped_column(Text, nullable=False)
    session_data: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    daily_action_limit: Mapped[int] = mapped_column(Integer, default=200, server_default="200")
    actions_today: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    last_action_reset: Mapped[date | None] = mapped_column(Date, nullable=True)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_challenge_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[IGAccountStatus] = mapped_column(
        Enum(IGAccountStatus, name="ig_account_status", create_constraint=True),
        default=IGAccountStatus.ACTIVE,
        server_default="ACTIVE",
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    user = relationship("User", back_populates="instagram_accounts")

    __table_args__ = (
        UniqueConstraint("user_id", "ig_username", name="uq_user_ig_username"),
    )

    def __repr__(self) -> str:
        return f"<InstagramAccount @{self.ig_username}>"
