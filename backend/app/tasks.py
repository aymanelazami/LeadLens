"""
LeadLens — Celery Tasks (stubs for Week 3-4).
"""

from app.celery_app import celery_app


@celery_app.task(name="app.tasks.reset_daily_counters")
def reset_daily_counters():
    """Reset daily API usage counters and Instagram action counts. Runs via Celery Beat."""
    # Will be implemented in Week 3
    print("[Task] Daily counters reset — stub")
    return {"status": "ok"}
