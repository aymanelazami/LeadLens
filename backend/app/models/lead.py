"""
LeadLens — Lead, LeadSocialLink, LeadMetricsHistory Models.
"""

import enum
import uuid
from datetime import date, datetime

from sqlalchemy import (
    ARRAY, BigInteger, Boolean, Date, DateTime, Enum, ForeignKey,
    Index, Integer, Numeric, String, Text, UniqueConstraint, func, text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class LeadStatus(str, enum.Enum):
    NEW = "new"
    CONTACTED = "contacted"
    RESPONDED = "responded"
    CONVERTED = "converted"
    LOST = "lost"


class SocialPlatform(str, enum.Enum):
    TWITTER = "twitter"
    TIKTOK = "tiktok"
    YOUTUBE = "youtube"
    FACEBOOK = "facebook"
    LINKEDIN = "linkedin"
    OTHER = "other"


class Lead(TimestampMixin, Base):
    __tablename__ = "leads"

    # --- Tier 1: Basic (collected on discovery) ---
    instagram_user_id: Mapped[int] = mapped_column(BigInteger, unique=True, nullable=False, index=True)
    username: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    profile_pic_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    external_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    is_private: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    is_business: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    account_category: Mapped[str | None] = mapped_column(String(100), nullable=True)
    follower_count: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    following_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    media_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    data_source: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # --- Tier 2: Enriched (on-demand) ---
    email_from_bio: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone_from_bio: Mapped[str | None] = mapped_column(String(50), nullable=True)
    whatsapp_link: Mapped[str | None] = mapped_column(Text, nullable=True)
    country: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    bio_language: Mapped[str | None] = mapped_column(String(10), nullable=True)
    content_niche: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    top_hashtags: Mapped[list | None] = mapped_column(ARRAY(Text), nullable=True)
    last_post_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    posting_frequency: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)

    # --- Tier 3: Deep Enrichment ---
    engagement_rate: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True, index=True)
    avg_likes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    avg_comments: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # --- System-Managed ---
    lead_score: Mapped[int] = mapped_column(Integer, default=0, server_default="0", index=True)
    lead_status: Mapped[LeadStatus] = mapped_column(
        Enum(LeadStatus, name="lead_status", create_constraint=True),
        default=LeadStatus.NEW,
        server_default="new",
        index=True,
    )
    data_completeness: Mapped[int] = mapped_column(Integer, default=0, server_default="0")

    # --- Foreign Keys ---
    source_search_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("searches.id", ondelete="SET NULL"),
        nullable=True,
    )
    collected_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # --- Timestamps ---
    first_collected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    last_enriched_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # --- Relationships ---
    collector = relationship("User", back_populates="leads")
    source_search = relationship("Search", back_populates="leads")
    social_links = relationship("LeadSocialLink", back_populates="lead", cascade="all, delete-orphan")
    metrics_history = relationship("LeadMetricsHistory", back_populates="lead", cascade="all, delete-orphan")
    notes = relationship("LeadNote", back_populates="lead", cascade="all, delete-orphan")
    lead_tags = relationship("LeadTag", back_populates="lead", cascade="all, delete-orphan")
    list_leads = relationship("ListLead", back_populates="lead", cascade="all, delete-orphan")

    # Full-text search index
    __table_args__ = (
        Index(
            "ix_leads_fulltext",
            text("to_tsvector('english', coalesce(username, '') || ' ' || coalesce(full_name, '') || ' ' || coalesce(bio, ''))"),
            postgresql_using="gin",
        ),
        Index("ix_leads_created_at", "created_at"),
    )

    def __repr__(self) -> str:
        return f"<Lead @{self.username} ({self.instagram_user_id})>"


class LeadSocialLink(TimestampMixin, Base):
    __tablename__ = "lead_social_links"

    lead_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("leads.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    platform: Mapped[SocialPlatform] = mapped_column(
        Enum(SocialPlatform, name="social_platform", create_constraint=True),
        nullable=False,
    )
    url: Mapped[str] = mapped_column(Text, nullable=False)
    username_on_platform: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Relationships
    lead = relationship("Lead", back_populates="social_links")

    __table_args__ = (
        UniqueConstraint("lead_id", "platform", name="uq_lead_social_platform"),
    )

    def __repr__(self) -> str:
        return f"<LeadSocialLink {self.platform.value}: {self.url}>"


class LeadMetricsHistory(Base):
    __tablename__ = "lead_metrics_history"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        server_default=func.gen_random_uuid(),
    )
    lead_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("leads.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    follower_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    following_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    media_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    engagement_rate: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    avg_likes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    avg_comments: Mapped[int | None] = mapped_column(Integer, nullable=True)
    snapshot_date: Mapped[date] = mapped_column(Date, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationships
    lead = relationship("Lead", back_populates="metrics_history")

    __table_args__ = (
        UniqueConstraint("lead_id", "snapshot_date", name="uq_lead_metrics_snapshot"),
    )

    def __repr__(self) -> str:
        return f"<LeadMetrics lead={self.lead_id} date={self.snapshot_date}>"
