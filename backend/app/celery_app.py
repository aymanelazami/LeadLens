"""
LeadLens — Celery Application Configuration.
"""

from celery import Celery
from app.config import settings

celery_app = Celery(
    "leadlens",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,  # 1 hour max per task
    task_soft_time_limit=3000,  # Soft limit at 50 minutes
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=100,
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    broker_connection_retry_on_startup=True,
)

# Celery Beat schedule (cron jobs)
celery_app.conf.beat_schedule = {
    "reset-daily-api-counters": {
        "task": "app.tasks.reset_daily_counters",
        "schedule": 86400.0,  # Every 24 hours
    },
}

# Auto-discover tasks from the tasks module
celery_app.autodiscover_tasks(["app"])
