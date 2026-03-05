"""
LeadLens — Instagram Account Service.

Handles CRUD operations with symmetric encryption for passwords.
"""

import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError

from app.models.instagram import InstagramAccount
from app.schemas.instagram import InstagramAccountCreate
from app.utils.encryption import encrypt_password

async def get_instagram_accounts(db: AsyncSession, user_id: uuid.UUID) -> list[InstagramAccount]:
    """Retrieve all Instagram accounts for a specific user."""
    stmt = select(InstagramAccount).where(InstagramAccount.user_id == user_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())

async def create_instagram_account(db: AsyncSession, user_id: uuid.UUID, account_in: InstagramAccountCreate) -> InstagramAccount:
    """Create a new Instagram account entry securely encrypting its password."""
    # Encrypt the plaintext password provided
    encrypted_pass = encrypt_password(account_in.ig_password)
    
    db_account = InstagramAccount(
        user_id=user_id,
        ig_username=account_in.ig_username,
        ig_password_encrypted=encrypted_pass,
        notes=account_in.notes
    )
    
    db.add(db_account)
    try:
        await db.commit()
        await db.refresh(db_account)
        return db_account
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have an Instagram account connected with this username."
        )

async def delete_instagram_account(db: AsyncSession, user_id: uuid.UUID, account_id: uuid.UUID) -> bool:
    """Delete an Instagram account."""
    stmt = select(InstagramAccount).where(
        InstagramAccount.id == account_id,
        InstagramAccount.user_id == user_id
    )
    result = await db.execute(stmt)
    account = result.scalar_one_or_none()
    
    if not account:
        raise HTTPException(status_code=404, detail="Instagram account not found.")
        
    await db.delete(account)
    await db.commit()
    return True
