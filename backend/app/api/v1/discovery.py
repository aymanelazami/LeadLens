"""
LeadLens — Instagram Discovery API Endpoints.
"""

import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.discovery import DiscoveryRunRequest, DiscoveryRunResponse
from app.services import discovery_service

router = APIRouter(prefix="/discovery", tags=["discovery"])


@router.post("/run/", response_model=DiscoveryRunResponse)
async def run_discovery(
    request: DiscoveryRunRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Run an Instagram discovery search.
    
    Supported methods:
    - **hashtag**: Find profiles from posts tagged with a hashtag
    - **location**: Find profiles from posts tagged with a location
    - **username**: Search profiles matching a keyword
    """
    try:
        ig_account_id = uuid.UUID(request.ig_account_id) if request.ig_account_id else None
        
        result = await discovery_service.run_discovery(
            db=db,
            user_id=current_user.id,
            method=request.method,
            query=request.query,
            max_results=request.max_results,
            ig_account_id=ig_account_id,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Discovery failed: {str(e)}")
