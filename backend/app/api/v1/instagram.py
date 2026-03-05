"""
LeadLens — Instagram Accounts API API Endpoints.
"""

import uuid
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.instagram import InstagramAccountCreate, InstagramAccountResponse
from app.services import instagram_service

router = APIRouter(prefix="/instagram", tags=["instagram"])

@router.get("/", response_model=list[InstagramAccountResponse])
async def list_instagram_accounts(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all Instagram accounts connected by the current user."""
    accounts = await instagram_service.get_instagram_accounts(db, current_user.id)
    return accounts

@router.post("/", response_model=InstagramAccountResponse, status_code=status.HTTP_201_CREATED)
async def create_instagram_account(
    account_in: InstagramAccountCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Connect a new Instagram account.
    The password will be symmetrically encrypted before being stored.
    """
    return await instagram_service.create_instagram_account(db, current_user.id, account_in)

@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_instagram_account(
    account_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Disconnect and delete an Instagram account."""
    await instagram_service.delete_instagram_account(db, current_user.id, account_id)
