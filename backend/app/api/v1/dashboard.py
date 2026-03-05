"""
LeadLens — Dashboard API Router.

Real aggregation queries for KPI stats, chart data, and recent activity.
"""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func, case, cast, Date, Integer, and_
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.lead import Lead

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_stats(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get dashboard KPI stats with real DB aggregation."""
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    base = select(Lead).where(Lead.collected_by == user.id, Lead.deleted_at.is_(None))

    # Total leads
    total_q = select(func.count(Lead.id)).where(Lead.collected_by == user.id, Lead.deleted_at.is_(None))
    total_result = await db.execute(total_q)
    total_leads = total_result.scalar() or 0

    # Leads added today
    today_q = select(func.count(Lead.id)).where(
        Lead.collected_by == user.id,
        Lead.deleted_at.is_(None),
        Lead.created_at >= today_start,
    )
    today_result = await db.execute(today_q)
    today_leads = today_result.scalar() or 0

    # Leads with email
    email_q = select(func.count(Lead.id)).where(
        Lead.collected_by == user.id,
        Lead.deleted_at.is_(None),
        Lead.email_from_bio.isnot(None),
        Lead.email_from_bio != "",
    )
    email_result = await db.execute(email_q)
    leads_with_email = email_result.scalar() or 0

    # Leads with phone
    phone_q = select(func.count(Lead.id)).where(
        Lead.collected_by == user.id,
        Lead.deleted_at.is_(None),
        Lead.phone_from_bio.isnot(None),
        Lead.phone_from_bio != "",
    )
    phone_result = await db.execute(phone_q)
    leads_with_phone = phone_result.scalar() or 0

    # Average lead score
    avg_q = select(func.avg(Lead.lead_score)).where(
        Lead.collected_by == user.id,
        Lead.deleted_at.is_(None),
    )
    avg_result = await db.execute(avg_q)
    avg_score_raw = avg_result.scalar()
    avg_lead_score = round(float(avg_score_raw), 1) if avg_score_raw else 0

    return {
        "success": True,
        "data": {
            "total_leads": total_leads,
            "today_leads": today_leads,
            "leads_with_email": leads_with_email,
            "leads_with_phone": leads_with_phone,
            "avg_lead_score": avg_lead_score,
            "email_percentage": round(leads_with_email / total_leads * 100, 1) if total_leads > 0 else 0,
            "phone_percentage": round(leads_with_phone / total_leads * 100, 1) if total_leads > 0 else 0,
        },
    }


@router.get("/charts")
async def get_charts(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get chart data: by country, niche, status, over time, score distribution."""
    base_filter = and_(Lead.collected_by == user.id, Lead.deleted_at.is_(None))

    # Leads by country (top 10)
    country_q = (
        select(Lead.country, func.count(Lead.id).label("count"))
        .where(base_filter, Lead.country.isnot(None), Lead.country != "")
        .group_by(Lead.country)
        .order_by(func.count(Lead.id).desc())
        .limit(10)
    )
    country_result = await db.execute(country_q)
    by_country = [{"name": row[0], "count": row[1]} for row in country_result.all()]

    # Leads by niche (top 10)
    niche_q = (
        select(Lead.content_niche, func.count(Lead.id).label("count"))
        .where(base_filter, Lead.content_niche.isnot(None), Lead.content_niche != "")
        .group_by(Lead.content_niche)
        .order_by(func.count(Lead.id).desc())
        .limit(10)
    )
    niche_result = await db.execute(niche_q)
    by_niche = [{"name": row[0], "count": row[1]} for row in niche_result.all()]

    # Leads by status
    status_q = (
        select(Lead.lead_status, func.count(Lead.id).label("count"))
        .where(base_filter)
        .group_by(Lead.lead_status)
    )
    status_result = await db.execute(status_q)
    by_status = [
        {"name": row[0].value if hasattr(row[0], 'value') else str(row[0]), "count": row[1]}
        for row in status_result.all()
    ]

    # Leads over time (last 30 days)
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    time_q = (
        select(
            cast(Lead.created_at, Date).label("date"),
            func.count(Lead.id).label("count"),
        )
        .where(base_filter, Lead.created_at >= thirty_days_ago)
        .group_by(cast(Lead.created_at, Date))
        .order_by(cast(Lead.created_at, Date))
    )
    time_result = await db.execute(time_q)
    over_time = [{"date": str(row[0]), "count": row[1]} for row in time_result.all()]

    # Score distribution (buckets: 0-19, 20-49, 50-79, 80-100)
    score_q = (
        select(
            case(
                (Lead.lead_score >= 80, "Hot (80-100)"),
                (Lead.lead_score >= 50, "Warm (50-79)"),
                (Lead.lead_score >= 20, "Cool (20-49)"),
                else_="Cold (0-19)",
            ).label("bucket"),
            func.count(Lead.id).label("count"),
        )
        .where(base_filter)
        .group_by("bucket")
    )
    score_result = await db.execute(score_q)
    score_distribution = [{"name": row[0], "count": row[1]} for row in score_result.all()]

    return {
        "success": True,
        "data": {
            "by_country": by_country,
            "by_niche": by_niche,
            "by_status": by_status,
            "over_time": over_time,
            "score_distribution": score_distribution,
        },
    }


@router.get("/recent")
async def get_recent_activity(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get 15 most recently collected leads as activity feed."""
    q = (
        select(Lead)
        .where(Lead.collected_by == user.id, Lead.deleted_at.is_(None))
        .order_by(Lead.created_at.desc())
        .limit(15)
    )
    result = await db.execute(q)
    leads = result.scalars().all()

    activities = [
        {
            "type": "lead_collected",
            "message": f"Lead @{lead.username} collected",
            "username": lead.username,
            "full_name": lead.full_name,
            "lead_id": str(lead.id),
            "timestamp": lead.created_at.isoformat() if lead.created_at else None,
        }
        for lead in leads
    ]

    return {"success": True, "data": activities}


@router.get("/jobs")
async def get_active_jobs(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get active/recent jobs for dashboard widget."""
    from app.models.job import CollectionJob

    q = (
        select(CollectionJob)
        .where(CollectionJob.user_id == user.id)
        .order_by(CollectionJob.created_at.desc())
        .limit(5)
    )
    result = await db.execute(q)
    jobs = result.scalars().all()

    data = [
        {
            "id": str(job.id),
            "job_type": job.job_type.value if hasattr(job.job_type, 'value') else str(job.job_type),
            "status": job.status.value if hasattr(job.status, 'value') else str(job.status),
            "progress_current": job.progress_current,
            "progress_total": job.progress_total,
            "leads_found": job.leads_found,
            "created_at": job.created_at.isoformat() if job.created_at else None,
        }
        for job in jobs
    ]

    return {"success": True, "data": data}
