"""
LeadLens — Main API Router.

Aggregates all versioned routers under /api/v1.
"""

from fastapi import APIRouter
from app.api.v1 import auth, leads, dashboard, users, tags, lists

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(leads.router)
api_router.include_router(tags.router)
api_router.include_router(lists.router)
api_router.include_router(dashboard.router)
api_router.include_router(users.router)

