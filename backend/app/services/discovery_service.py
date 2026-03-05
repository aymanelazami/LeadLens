"""
LeadLens — Instagram Discovery Service.

Uses instagrapi (Instagram Private API / Mobile API) to search Instagram
by hashtag, location, or username, then saves discovered profiles as leads.

Supports proxy rotation to bypass IP-level rate limits.
"""

import re
import json
import time
import uuid
import logging
from datetime import datetime
from typing import Any

from instagrapi import Client
from instagrapi.exceptions import (
    LoginRequired,
    ChallengeRequired,
    TwoFactorRequired,
    BadPassword,
    PleaseWaitFewMinutes,
)
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.instagram import InstagramAccount
from app.models.lead import Lead
from app.models.proxy import ProxyPool
from app.utils.encryption import decrypt_password

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
#  Client factory
# ---------------------------------------------------------------------------

def _create_client(proxy_url: str | None = None) -> Client:
    """Create a fresh instagrapi Client with sensible defaults."""
    cl = Client()
    cl.delay_range = [2, 5]
    cl.request_timeout = 30
    cl.set_country("US")
    cl.set_country_code(1)
    cl.set_locale("en_US")
    cl.set_timezone_offset(-18000)
    
    if proxy_url:
        cl.set_proxy(proxy_url)
        logger.info(f"Using proxy: {proxy_url.split('@')[-1] if '@' in proxy_url else proxy_url}")
    
    return cl


def _get_client(
    ig_username: str,
    ig_password: str,
    session_data: dict | None = None,
    proxy_url: str | None = None,
) -> Client:
    """Create an instagrapi Client and log in, with optional proxy."""

    # --- Try to reuse session ---
    if session_data:
        try:
            cl = _create_client(proxy_url)
            cl.set_settings(session_data)
            cl.login(ig_username, ig_password)
            cl.get_timeline_feed()
            logger.info(f"Logged in as @{ig_username} using saved session")
            return cl
        except Exception as e:
            logger.info(f"Saved session failed ({e}), doing fresh login")

    # --- Fresh login with retry ---
    max_retries = 2
    for attempt in range(max_retries):
        try:
            cl = _create_client(proxy_url)
            cl.login(ig_username, ig_password)
            logger.info(f"Logged in as @{ig_username} (fresh login, attempt {attempt + 1})")
            return cl
        except json.JSONDecodeError:
            if attempt < max_retries - 1:
                wait = 5 * (attempt + 1)
                logger.warning(f"Instagram returned non-JSON (attempt {attempt + 1}), retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise ValueError(
                    "Instagram is temporarily blocking login from this IP. "
                    "Add a proxy in Settings → Proxy Pool, or wait 5-10 minutes and try again."
                )
        except (BadPassword,):
            raise ValueError(f"Wrong password for @{ig_username}. Update it in Settings.")
        except (ChallengeRequired,):
            raise ValueError(
                f"Instagram requires verification for @{ig_username}. "
                "Open Instagram on your phone, complete the security check, then try again."
            )
        except (TwoFactorRequired,):
            raise ValueError(f"2FA is required for @{ig_username}. Disable 2FA or use an app password.")
        except (PleaseWaitFewMinutes,):
            raise ValueError("Instagram rate limit. Wait a few minutes and try again.")

    raise ValueError("Login failed after retries. Please try again later.")


# ---------------------------------------------------------------------------
#  Profile → dict converter
# ---------------------------------------------------------------------------

def _user_to_dict(user_info: Any) -> dict:
    """Convert an instagrapi UserShort/User object into a flat dict matching Lead columns."""
    bio = getattr(user_info, 'biography', '') or ''

    email_match = re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', bio)
    email_from_bio = email_match.group(0) if email_match else None

    phone_match = re.search(r'[\+]?[\d\s\-\(\)]{7,15}', bio)
    phone_from_bio = phone_match.group(0).strip() if phone_match else None

    return {
        "instagram_user_id": int(user_info.pk),
        "username": user_info.username,
        "full_name": getattr(user_info, 'full_name', None) or None,
        "profile_pic_url": str(getattr(user_info, 'profile_pic_url', '')) or None,
        "bio": bio or None,
        "external_url": str(getattr(user_info, 'external_url', '')) if getattr(user_info, 'external_url', None) else None,
        "is_verified": getattr(user_info, 'is_verified', False),
        "is_private": getattr(user_info, 'is_private', False),
        "is_business": getattr(user_info, 'is_business', False),
        "account_category": getattr(user_info, 'category', None),
        "follower_count": getattr(user_info, 'follower_count', None),
        "following_count": getattr(user_info, 'following_count', None),
        "media_count": getattr(user_info, 'media_count', None),
        "email_from_bio": email_from_bio,
        "phone_from_bio": phone_from_bio,
    }


# ---------------------------------------------------------------------------
#  Discovery methods
# ---------------------------------------------------------------------------

def _discover_hashtag(cl: Client, query: str, max_results: int) -> list[dict]:
    """Find profiles from recent posts tagged with the given hashtag."""
    tag = query.lstrip("#").strip().replace(" ", "")
    seen_ids: set[int] = set()
    profiles: list[dict] = []

    try:
        medias = cl.hashtag_medias_recent(tag, amount=min(max_results * 2, 50))
        for media in medias:
            if len(profiles) >= max_results:
                break
            try:
                owner_pk = media.user.pk
                if int(owner_pk) not in seen_ids:
                    seen_ids.add(int(owner_pk))
                    user_info = cl.user_info(owner_pk)
                    profiles.append(_user_to_dict(user_info))
            except Exception as e:
                logger.warning(f"Error fetching profile from hashtag post: {e}")
                continue
    except Exception as e:
        logger.error(f"Hashtag search error for '{tag}': {e}")
        raise ValueError(f"Could not search hashtag '#{tag}': {str(e)}")

    return profiles


def _discover_location(cl: Client, query: str, max_results: int) -> list[dict]:
    """Find profiles from posts tagged with a specific location."""
    seen_ids: set[int] = set()
    profiles: list[dict] = []

    try:
        locations = cl.fbsearch_places(query)
        if not locations:
            raise ValueError(f"No location found for '{query}'")

        location = locations[0]
        location_pk = location.pk
        logger.info(f"Found location: {location.name} (PK: {location_pk})")

        medias = cl.location_medias_recent(location_pk, amount=min(max_results * 2, 50))
        for media in medias:
            if len(profiles) >= max_results:
                break
            try:
                owner_pk = media.user.pk
                if int(owner_pk) not in seen_ids:
                    seen_ids.add(int(owner_pk))
                    user_info = cl.user_info(owner_pk)
                    profiles.append(_user_to_dict(user_info))
            except Exception as e:
                logger.warning(f"Error fetching profile from location post: {e}")
                continue
    except ValueError:
        raise
    except Exception as e:
        logger.error(f"Location search error for '{query}': {e}")
        raise ValueError(f"Could not search location '{query}': {str(e)}")

    return profiles


def _discover_username(cl: Client, query: str, max_results: int) -> list[dict]:
    """Find profiles matching a keyword using Instagram's user search."""
    profiles: list[dict] = []
    seen_ids: set[int] = set()

    try:
        users = cl.search_users(query, count=max_results)
        for user_short in users[:max_results]:
            try:
                uid = int(user_short.pk)
                if uid not in seen_ids:
                    seen_ids.add(uid)
                    user_info = cl.user_info(user_short.pk)
                    profiles.append(_user_to_dict(user_info))
            except Exception as e:
                logger.warning(f"Error fetching user profile: {e}")
                continue
    except Exception as e:
        logger.error(f"Username search error for '{query}': {e}")
        raise ValueError(f"Could not search for users matching '{query}': {str(e)}")

    return profiles


# ---------------------------------------------------------------------------
#  Main entry point
# ---------------------------------------------------------------------------

METHODS = {
    "hashtag": _discover_hashtag,
    "location": _discover_location,
    "username": _discover_username,
}


async def _get_proxy_url(db: AsyncSession, user_id: uuid.UUID) -> str | None:
    """Fetch a healthy, enabled proxy for the given user. Returns proxy URL or None."""
    stmt = (
        select(ProxyPool)
        .where(
            ProxyPool.user_id == user_id,
            ProxyPool.is_enabled == True,
            ProxyPool.is_healthy == True,
        )
        .order_by(ProxyPool.last_used_at.asc().nullsfirst())
        .limit(1)
    )
    result = await db.execute(stmt)
    proxy = result.scalar_one_or_none()

    if not proxy:
        return None

    # Build proxy URL: protocol://user:pass@host:port
    auth = ""
    if proxy.username:
        pw = decrypt_password(proxy.password_encrypted) if proxy.password_encrypted else ""
        auth = f"{proxy.username}:{pw}@"

    url = f"{proxy.protocol.value}://{auth}{proxy.host}:{proxy.port}"

    # Update usage timestamp
    proxy.last_used_at = datetime.utcnow()
    proxy.total_requests += 1
    await db.commit()

    return url


async def run_discovery(
    db: AsyncSession,
    user_id: uuid.UUID,
    method: str,
    query: str,
    max_results: int = 30,
    ig_account_id: uuid.UUID | None = None,
) -> dict:
    """Run an Instagram discovery search and save results as leads."""
    if method not in METHODS:
        raise ValueError(f"Unknown method: {method}. Use: {', '.join(METHODS.keys())}")

    # --- 1. Get the Instagram account ---
    if ig_account_id:
        stmt = select(InstagramAccount).where(
            InstagramAccount.id == ig_account_id,
            InstagramAccount.user_id == user_id,
        )
    else:
        stmt = select(InstagramAccount).where(
            InstagramAccount.user_id == user_id,
            InstagramAccount.is_active == True,
        ).limit(1)

    result = await db.execute(stmt)
    ig_account = result.scalar_one_or_none()
    if not ig_account:
        raise ValueError("No Instagram account connected. Add one in Settings first.")

    # --- 2. Get optional proxy ---
    proxy_url = await _get_proxy_url(db, user_id)

    # --- 3. Login and run discovery ---
    ig_password = decrypt_password(ig_account.ig_password_encrypted)
    session_data = ig_account.session_data

    import asyncio
    loop = asyncio.get_event_loop()
    discover_fn = METHODS[method]

    try:
        cl = await loop.run_in_executor(
            None, _get_client, ig_account.ig_username, ig_password, session_data, proxy_url
        )

        # Save session for faster future logins
        new_session = cl.get_settings()
        ig_account.session_data = new_session
        ig_account.last_login_at = datetime.utcnow()
        await db.commit()

        discovered_profiles = await loop.run_in_executor(
            None, discover_fn, cl, query, max_results
        )
    except json.JSONDecodeError:
        raise ValueError(
            "Instagram is temporarily blocking requests. "
            "Add a proxy in Settings, or wait 5-10 minutes and try again."
        )
    except ValueError:
        raise
    except Exception as e:
        raise ValueError(f"Discovery failed: {str(e)}")

    # --- 4. Save as leads ---
    leads_new = 0
    leads_updated = 0
    saved_leads = []

    for profile_data in discovered_profiles:
        ig_user_id = profile_data["instagram_user_id"]
        existing_result = await db.execute(
            select(Lead).where(
                Lead.instagram_user_id == ig_user_id,
                Lead.collected_by == user_id,
                Lead.deleted_at.is_(None),
            )
        )
        existing_lead = existing_result.scalar_one_or_none()

        if existing_lead:
            for key, value in profile_data.items():
                if value is not None:
                    setattr(existing_lead, key, value)
            existing_lead.last_enriched_at = datetime.utcnow()
            leads_updated += 1
            saved_leads.append(existing_lead)
        else:
            lead = Lead(
                collected_by=user_id,
                data_source=f"discovery:{method}:{query}",
                **profile_data,
            )
            db.add(lead)
            leads_new += 1
            saved_leads.append(lead)

    await db.commit()
    for lead in saved_leads:
        await db.refresh(lead)

    return {
        "leads_found": len(discovered_profiles),
        "leads_new": leads_new,
        "leads_updated": leads_updated,
        "leads": [
            {
                "id": str(lead.id),
                "username": lead.username,
                "full_name": lead.full_name,
                "bio": lead.bio,
                "follower_count": lead.follower_count,
                "following_count": lead.following_count,
                "is_verified": lead.is_verified,
                "is_business": lead.is_business,
                "profile_pic_url": lead.profile_pic_url,
                "email_from_bio": lead.email_from_bio,
                "phone_from_bio": lead.phone_from_bio,
            }
            for lead in saved_leads
        ],
    }
