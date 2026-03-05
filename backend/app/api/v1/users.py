"""
LeadLens — Users / Compliance API Router.
"""

from fastapi import APIRouter

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me/data-export")
async def export_user_data():
    """Export all user data (GDPR) — to be implemented."""
    return {"success": True, "message": "Data export will be implemented in a future phase."}


@router.delete("/me")
async def delete_account():
    """Delete user account and all data (GDPR) — to be implemented."""
    return {"success": True, "message": "Account deletion will be implemented in a future phase."}
