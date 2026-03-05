You are a senior full-stack developer, database architect, and product
designer. Help me build a complete web platform called "LeadLens" — an
Instagram Lead Generation & Management tool for personal/small-team use.

Read every section fully before generating any code.

==========================================================
CRITICAL CONSTRAINTS — READ BEFORE ANYTHING
==========================================================

- I am a solo developer (or very small team).
- Instagram's Basic Display API was deprecated December 2024. Do NOT
  reference it anywhere.
- Instagram aggressively blocks scrapers. The system must use
  MULTIPLE data acquisition layers in a priority order.
- The primary Instagram data method must be the Python library
  "instagrapi" (Instagram private/mobile API wrapper) combined with
  third-party APIs (RapidAPI, Apify) as fallback.
- Every external API call has a cost. Design the system to be FRUGAL:
  collect basic data cheaply first, deep-enrich only leads I select.
- Be realistic about what data is actually obtainable in 2025.
- I need COMPLETE, RUNNABLE code for every file. No pseudocode.
  No placeholders. No "add more later." No "implement similarly."
  Every file must be finished.

==========================================================
SECTION 1: WHAT THIS PLATFORM DOES
==========================================================

LeadLens lets me:
1. Find Instagram users matching targeting criteria
2. Collect their publicly available profile data
3. Store leads in an organized, searchable database
4. Score, filter, tag, annotate, and manage leads
5. Organize leads into named lists/segments
6. Export leads in CSV, Excel, JSON formats
7. Track lead lifecycle status (new → contacted → responded → converted / lost)
8. View analytics on my lead database via a dashboard
9. Run collection jobs in the background with real-time progress
10. Manage API budgets and proxy rotation

==========================================================
SECTION 2: TECH STACK — USE EXACTLY THIS
==========================================================

BACKEND (Python):
- Python 3.11+
- FastAPI as the web framework (async, auto OpenAPI docs, type hints)
- SQLAlchemy 2.0 as ORM (async mode with asyncpg driver)
- Alembic for database migrations
- Celery + Redis as background job queue (for collection/enrichment jobs)
- Redis for caching, rate-limit counters, and session storage
- Pydantic v2 for request/response validation and serialization
- python-jose for JWT token creation/verification
- passlib[bcrypt] for password hashing
- httpx (async HTTP client) for external API calls
- python-socketio for WebSocket real-time updates to frontend
- instagrapi for Instagram mobile API access (primary data source)
- instaloader as secondary Instagram data source
- pandas for data export (CSV, Excel, JSON)
- openpyxl for Excel file generation
- langdetect for bio language detection
- APScheduler for cron-like scheduled tasks
- Pillow for image handling (if needed)
- python-multipart for file uploads
- cryptography (Fernet) for encrypting stored API keys
- structlog for structured logging
- sentry-sdk for error tracking

FRONTEND (TypeScript/React):
- Next.js 14+ with App Router and TypeScript
- Tailwind CSS for styling
- shadcn/ui component library (built on Radix UI)
- TanStack Table v8 for data tables (sorting, filtering, pagination)
- Recharts for dashboard charts and visualizations
- React Hook Form + Zod for form validation
- TanStack Query (React Query v5) for server state/data fetching
- Zustand for minimal client-side state
- socket.io-client for real-time WebSocket updates
- Lucide React for icons
- sonner for toast notifications
- date-fns for date formatting
- next-themes for dark/light mode

DATABASE & INFRASTRUCTURE:
- PostgreSQL 16 as primary database
- Redis 7 for caching, Celery broker, rate limiting
- Docker + Docker Compose for local development (all services)
- Nginx as reverse proxy in production (optional for MVP)
- File storage: local filesystem (MVP), S3-compatible (production)
- Email: Resend for transactional emails (verification, alerts)
- Proxy service: BrightData or SmartProxy (design proxy system
  to work with any SOCKS5/HTTP proxy provider)
- Monitoring: Sentry for error tracking

WHY THIS STACK:
- FastAPI: async-native (critical for making concurrent API calls to
  Instagram and enrichment services), automatic OpenAPI docs,
  Pydantic validation, modern Python
- instagrapi: THE most powerful Python Instagram library — handles
  user search, profile data, followers, hashtags, locations via
  Instagram's mobile API. Saves months vs raw scraping.
- Celery: production-grade job queue with retry, backoff, rate
  limiting, priority queues, scheduled tasks, monitoring
- SQLAlchemy 2.0: async support, mature, powerful query building,
  works perfectly with FastAPI
- pandas: export to CSV/Excel/JSON in 3 lines of code
- Next.js frontend: best React framework for complex UIs, SSR,
  routing, excellent DX
- PostgreSQL: JSONB for flexible data, full-text search built-in,
  ARRAY types for hashtags, robust and scalable
- Redis: needed for Celery anyway, adds caching for free

==========================================================
SECTION 3: DATA MODEL — WHAT TO COLLECT PER LEAD
==========================================================

THREE DATA TIERS to control cost:

TIER 1 — BASIC (collected on discovery, cheapest):
- instagram_user_id (numeric BIGINT, IMMUTABLE — canonical identifier)
- username (can change, so always store user_id too)
- full_name
- profile_pic_url
- bio text
- external_url (website from bio)
- is_verified (boolean)
- is_private (boolean)
- is_business_account (boolean)
- account_category (e.g., "Restaurant", "Artist" — if business)
- follower_count
- following_count
- media_count (total posts)
- data_source (which method/API provided this data)
- last_collected_at (timestamp of most recent data fetch)

TIER 2 — ENRICHED (on-demand for selected leads, moderate cost):
- email_from_bio (regex-extracted from bio text)
- phone_from_bio (regex-extracted from bio text)
- whatsapp_link (extracted from bio or link-in-bio page)
- other_social_links (twitter, tiktok, youtube, linkedin, facebook —
  parsed from bio text and link-in-bio pages like Linktree)
- country (detected from bio text, location tags, or language)
- city (detected from bio text or frequent location tags)
- bio_language (detected via langdetect library)
- content_niche (auto-categorized from bio keywords + hashtags)
- top_hashtags (from recent posts if accessible)
- last_post_date
- posting_frequency (posts per week, estimated)

TIER 3 — DEEP ENRICHMENT (expensive, only high-priority leads):
- engagement_rate (avg likes+comments / followers × 100)
- avg_likes_per_post
- avg_comments_per_post
- email_via_enrichment_api (Hunter.io, Snov.io, Apollo.io)
- phone_via_enrichment_api
- linkedin_profile_url (cross-referenced)
- company_info (Clearbit or similar)

SYSTEM-MANAGED FIELDS (auto-generated, not from Instagram):
- lead_id (internal UUID primary key)
- lead_score (0-100 integer, auto-calculated)
- lead_status (enum: new / contacted / responded / converted / lost)
- custom_tags (user-applied, many-to-many)
- notes (timestamped text entries)
- source_search_id (FK — which search query discovered this lead)
- first_collected_at (immutable timestamp)
- last_updated_at
- data_completeness (integer 0-100, percentage of fields populated)
- is_deleted (soft delete boolean)

PARTIAL DATA RULES:
- A lead is VALID with only Tier 1 data. Missing fields are NULL.
- Never block lead creation because enrichment failed.
- Show data completeness visually (progress bar per lead).
- If a re-fetch gets newer data, keep old values in metrics history table.
- Deduplication key: instagram_user_id (BIGINT, unique). If a
  discovery finds a user already in DB, UPDATE the existing record
  instead of creating a duplicate.

==========================================================
SECTION 4: DATA COLLECTION SOURCES — PRIORITY ORDER
==========================================================

SOURCE 1 — INSTAGRAPI (PRIMARY, most powerful):
Python library that uses Instagram's mobile/private API.

Use it for:
- Search users by username keyword: cl.search_users("fitness coach")
- Get user info by username: cl.user_info_by_username("johndoe")
- Get user info by user_id: cl.user_info(user_id)
- Get user's followers: cl.user_followers(user_id, amount=100)
- Get user's following: cl.user_following(user_id, amount=100)
- Search by hashtag: cl.hashtag_medias_recent("fitness", amount=50)
  → extract unique user_ids from posts
- Search by location: cl.location_medias_recent(location_pk, amount=50)
  → extract unique user_ids from posts
- Get user's recent media: cl.user_medias(user_id, amount=12)
  → calculate engagement rate
- Get media likers: cl.media_likers(media_id)
- Get media comments: cl.media_comments(media_id)

ANTI-BAN MEASURES FOR INSTAGRAPI:
- Use a DEDICATED Instagram account (not my main account)
- Implement session persistence: save/load session via cl.dump_settings()
  and cl.load_settings() to avoid re-login
- Add random delays between calls: 2-5 seconds (with jitter)
- Daily action limits: max 200 profile lookups/day, max 100 follower
  list pulls/day (configurable in settings)
- Rotate between multiple Instagram accounts if available
- Handle ChallengeRequired: pause and alert the user
- Handle LoginRequired: re-authenticate and retry
- Handle PleaseWaitFewMinutes: exponential backoff starting at 5 min
- Handle all instagrapi exceptions gracefully with specific handlers
- Track actions per account per day (store in Redis)
- Warm up new accounts gradually: Day 1: 20 actions, Day 2: 50,
  Day 3: 100, Day 7+: 200

INSTAGRAPI SESSION MANAGEMENT:
- Store Instagram account credentials encrypted in DB (api_configurations table)
- On startup, load saved session from file/DB
- If session invalid, re-login and save new session
- Support multiple Instagram accounts with round-robin rotation
- Show account health status in settings (last login, action count today,
  any challenges pending)

SOURCE 2 — THIRD-PARTY APIs (FALLBACK/SUPPLEMENT):
When instagrapi is rate-limited or for bulk operations:
- RapidAPI Instagram endpoints (various providers)
- Apify Instagram actors
- ScrapingBee
- PhantomBuster

Build an ADAPTER PATTERN so each API is interchangeable:
```python
class InstagramDataSource(ABC):
    @abstractmethod
    async def get_user_info(self, username: str) -> UserProfile: ...
    @abstractmethod
    async def search_users(self, query: str) -> List[UserProfile]: ...
    @abstractmethod
    async def get_followers(self, user_id: int, count: int) -> List[UserProfile]: ...
    @abstractmethod
    async def get_hashtag_users(self, hashtag: str, count: int) -> List[UserProfile]: ...
Each adapter implements this interface. Core logic never knows
which source is being used. Adding a new API = one new adapter file +
one config entry.

SOURCE 3 — DIRECT SCRAPING (LAST RESORT):

Only when Sources 1 and 2 are unavailable
Use Playwright (Python) with stealth plugin
Only for public profile pages
Accept that this WILL break periodically
Monitor success rate; alert if below 80%
SOURCE 4 — MANUAL + BULK IMPORT:

Paste single username → fetch via Source 1 or 2 → store
Paste Instagram URL → extract username → fetch → store
Upload CSV of usernames → queue batch fetch as Celery job
Manual data entry form (for leads from non-Instagram channels)
SOURCE 5 — ENRICHMENT APIs (SUPPLEMENTARY):

Hunter.io: find email by domain (from lead's website URL)
Snov.io: email finder
Apollo.io: contact enrichment
Clearbit: company enrichment
Link-in-bio resolver: HTTP GET their bio URL → parse Linktree/
Beacons/Stan store pages for emails, socials, phone numbers
(this is often the RICHEST source of contact info)
API COST TRACKING:

Log every external API call: timestamp, source_name, endpoint,
estimated_cost, response_status, response_time_ms
Dashboard widget: daily/weekly/monthly API spend
Budget alerts: configurable threshold (e.g., warn at $50/day)
Per-API daily call limits (configurable in settings)
Cost estimation before starting a job: "This collection will
make approximately 150 API calls, estimated cost: $3.00. Proceed?"
REALISTIC THROUGHPUT:

instagrapi: 100-200 profiles/day per Instagram account (safely)
RapidAPI: 100-500 profiles/hour (depends on plan, $50-200/mo)
Apify: 1,000-5,000 profiles/run ($5-50/run)
Link-in-bio parsing: ~500/hour (simple HTTP requests)
Total realistic: 500-2,000 new leads/day on moderate budget
==========================================================
SECTION 5: SEARCH & TARGETING ENGINE
TWO MODES:

MODE A — SEARCH MY DATABASE (instant, free, primary mode):
Full-text search + filters against my local PostgreSQL database.
This is what I use 90% of the time. Must be fast (<200ms).

Uses PostgreSQL full-text search with tsvector on:
username, full_name, bio, country, city, content_niche

MODE B — DISCOVER NEW LEADS (costs API calls, runs as background job):
Starts a Celery job that calls Instagram APIs to find new leads.

Discovery methods:
a) By hashtag: "Find users who posted with #veganrecipes"
b) By location: "Find users who posted in New York City"
c) By seed account: "Find followers of @competitor_brand"
d) By username search: "Search users matching 'fitness coach'"
e) By similar: "Find accounts similar to these 5 leads I selected"

Each discovery method creates a Celery job that:

Calls the appropriate API/instagrapi method
Collects Tier 1 data for each user found
Deduplicates against existing leads (by instagram_user_id)
Stores new leads in DB
Sends real-time progress updates via WebSocket
Logs job results
FILTER CRITERIA (work in both modes):

Location:

Country (dropdown, multi-select from country list)
City (type-ahead autocomplete, multi-select)
Region/State (type-ahead)
OR logic between selections: "New York OR Los Angeles"
Follower Range:

Presets: Nano 1K-10K, Micro 10K-50K, Mid 50K-500K,
Macro 500K-1M, Mega 1M+
Custom range: min/max number inputs
Also filter by following_count and media_count ranges
Niche / Category:

Predefined list: Fitness & Health, Beauty & Cosmetics,
Fashion & Style, Food & Cooking, Real Estate, E-commerce,
Travel & Tourism, Tech & SaaS, Education & Courses,
Entertainment, Coaching & Consulting, Local Business,
Photography, Music, Art & Design, Parenting & Family,
Finance & Investing, Automotive, Sports, Gaming,
Pets & Animals, Home & Garden, Non-profit, Medical & Wellness
Custom keyword match in bio text
Auto-detected niche tag
Account Properties:

Business accounts only (toggle)
Has email visible (toggle)
Has website in bio (toggle)
Has phone visible (toggle)
Is verified (toggle)
Is NOT private (toggle, default ON)
Posted within last N days (number input)
Minimum engagement rate (number input, only for enriched leads)
Lead Management Filters:

By status: multi-select (new/contacted/responded/converted/lost)
By tags: multi-select from existing tags
By list membership: multi-select from existing lists
By lead score range: min/max slider
By collection date range: date picker
By data completeness: min percentage
Has email (any source): toggle
Has phone (any source): toggle
SAVED SEARCHES:

Save any filter combination as named preset
Organize in folders
"Run again" button to discover NEW leads matching same criteria
Show count of new leads found since last run
Quick-apply from sidebar
==========================================================
SECTION 6: PLATFORM PAGES & UI/UX SPECIFICATION
DESIGN SYSTEM:

Dark mode default, light mode toggle (next-themes)
Clean, dense, professional — inspired by Linear + Airtable
Desktop-first (1280px+ optimized) but responsive
Keyboard shortcuts: Cmd+K search, Cmd+N new lead, Cmd+E export
Consistent spacing, typography (Inter font via next/font)
Color palette: neutral grays, blue primary, green/yellow/red for scores
LAYOUT:

Fixed left sidebar (collapsible to icons):
Logo "LeadLens" at top
Dashboard
Discover
Leads
Lists
Exports
Jobs
Settings
Collapse/expand button at bottom
Top header bar:
Global search (Cmd+K)
Notifications bell icon
User avatar + dropdown (settings, logout)
Main content area (scrollable)
--- PAGE SPECIFICATIONS ---

PAGE 1: AUTH PAGES (routes: /login, /register, /forgot-password, /reset-password)

Clean centered card layout
Email + password login
Google OAuth button
Register: name, email, password, confirm password
Email verification flow (send code, verify)
Forgot password: enter email → receive reset link
JWT access token (15 min) stored in memory
JWT refresh token (7 days) stored in httpOnly cookie
On 401 response: automatically refresh and retry request
PAGE 2: DASHBOARD (route: /dashboard)

Top row — 5 KPI metric cards:
Total Leads (all time, with +X today badge)
Leads with Email (count, percentage bar)
Leads with Phone (count, percentage bar)
Average Lead Score (with color indicator)
API Budget Used Today ($X / $Y limit)
Row 2 — Charts (2 columns):
Left: Leads by Country (top 10, horizontal bar chart)
Right: Leads by Niche (top 10, horizontal bar chart)
Row 3 — Charts (2 columns):
Left: Lead Collection Over Time (line chart, last 30 days)
Right: Leads by Status (donut/pie chart with legend)
Row 4:
Left: Lead Score Distribution (histogram)
Right: Recent Activity Feed (last 15 actions: collections,
exports, status changes — with timestamps)
Row 5:
Active Jobs (compact list with progress bars)
Quick Actions: "New Discovery", "Import Leads", "Export All"
PAGE 3: DISCOVER (route: /discover)

Two tabs: "Search My Leads" | "Find New Leads"
Tab "Search My Leads":

Top: search bar (full-text search, instant)
Left panel: all filter controls (collapsible sections)
Main: results table (same component as Leads page but filtered)
Instant results as filters change (debounced 300ms)
Tab "Find New Leads":

Discovery method selector (cards):
"By Hashtag" — input hashtag(s)
"By Location" — select location
"By Seed Account" — input username(s) to get their followers
"By Username Search" — input search keywords
After selecting method + parameters:
"How many leads to collect?" slider (10-1000)
Estimated cost display
"Start Collection" primary button
When job is running:
Progress bar with live count: "Collecting... 47/200 found"
Results stream in below in real-time (WebSocket)
Each row: avatar, username, full_name, followers, country,
email icon (✓/✗), phone icon (✓/✗), score badge
"Pause" and "Cancel" buttons
When complete:
Summary: "Found 183 new leads, 17 already existed (updated)"
Bulk action bar: "Save All to List", "Export Results"
PAGE 4: LEADS TABLE (route: /leads)
Full-featured data table (TanStack Table):

Default columns: Checkbox, Avatar, Username, Full Name, Followers,
Email, Phone, Country, Niche, Engagement Rate, Lead Score,
Status, Tags, Date Collected
Column features:
Show/hide any column (column visibility menu)
Resize by dragging column borders
Sort by clicking header (asc/desc/none cycle)
Multi-column sort (shift+click)
Filter bar above table:
Active filters shown as removable pills
"Add Filter" dropdown → select field → select operator
(equals, contains, greater than, etc.) → enter value
"Clear All Filters" button
Search bar: full-text search across all fields
Results count: "Showing 1-50 of 2,847 leads"
Pagination: page size selector (25/50/100), page navigation
Row interactions:
Click row → slide-over panel with lead detail (right side, 40% width)
Checkbox column for multi-select
Bulk action toolbar (appears when checkboxes selected):
"X selected" counter
Change Status (dropdown)
Add Tags (multi-select)
Add to List (dropdown)
Enrich Selected (triggers Tier 2 enrichment job)
Export Selected
Delete (with confirmation modal)
Inline editing:
Status: click to show dropdown, change directly
Tags: click to show tag input, add/remove directly
View presets:
Save current view (filters + columns + sort) with a name
Switch between saved views from dropdown
Default views: "All Leads", "Has Email", "High Score", "Needs Attention"
PAGE 5: LEAD DETAIL (slide-over panel from Leads page, OR route: /leads/[id])

Header section:

Large avatar (80px)
Full name, username with @ prefix
Verification badge (if verified)
Lead score badge (color-coded: green/yellow/orange/red)
Status dropdown (change inline)
"Open on Instagram" external link button
"Enrich" button (fetch more data)
Three-dot menu: Delete, Add to List, Export
Contact Information section:

Email (with copy button, mailto link) — show source: "from bio" / "from Hunter.io"
Phone (with copy button, tel link)
Website (clickable link)
WhatsApp (link)
Social links: icons for each platform (Twitter/X, TikTok,
YouTube, LinkedIn, Facebook) — only show detected ones
If no contact info: "Enrich this lead" CTA button
Metrics section:

Three stat cards: Followers, Following, Posts
Engagement rate (if available) with assessment text
Average likes & comments (if available)
If multiple data fetches exist: mini line chart of follower growth
Profile Analysis section:

Bio text (full, with keywords highlighted based on search)
Niche category badge
Location: country flag + city
Bio language
Top hashtags (tag cloud or inline pills)
Last post date + posting frequency
Data completeness progress bar
Notes & Activity section:

"Add note" — text area + save button
Timeline (chronological, newest first):
Notes (with text, author, timestamp)
Status changes ("Changed from New to Contacted" + timestamp)
Data events ("Enriched via Hunter.io" + timestamp)
List additions ("Added to 'NYC Fitness' list" + timestamp)
Collection event ("First collected from #fitness search" + timestamp)
Tags section:

Show current tags as colored pills with × remove button
"Add tag" autocomplete input (search existing or create new)
Lists section:

Show lists this lead belongs to (with remove button each)
"Add to list" dropdown
Similar Leads section:

5 leads with similar niche + location + follower range
Each shows: avatar, username, followers, score
"Find More Like This" button → opens Discover with pre-filled filters
PAGE 6: LISTS (route: /lists)

Grid of list cards (responsive, 3-4 columns):
Each card: color stripe, name, description (truncated),
lead count, "Last updated X ago"
Click card → navigates to list detail page
"Create New List" button → modal:
Name (required)
Description (optional)
Color picker
List detail page (/lists/[id]):
Header: list name, description, lead count, created date
Actions: Edit, Export, Delete, Share (Phase 2)
Below: full Leads Table component filtered to this list
"Add Leads" button → opens modal to search & select leads
Special system lists (auto-generated, read-only filter):
"All Leads"
"Has Email"
"High Score (80+)"
"Recently Added (7 days)"
"Needs Follow-up" (contacted > 7 days ago, status not updated)
PAGE 7: EXPORTS (route: /exports)

"New Export" button → wizard modal:
Step 1: Source — All Leads / Current Filter / Specific List (dropdown)
Step 2: Columns — checkbox list of all fields, select/deselect all
Step 3: Format — CSV / Excel (.xlsx) / JSON
Step 4: Preview — show row count + first 5 rows in mini table
Step 5: Confirm → generates file → download starts
Export History table:
Columns: Date, Source, Format, Rows, File Size, Download button
Keep files for 30 days, then auto-delete
Scheduled Exports (Phase 2):
Create rule: list + format + frequency (daily/weekly) + email delivery
PAGE 8: JOBS (route: /jobs)

Table of all jobs:
Columns: ID (short), Type (discovery/enrichment/import/export),
Status badge (queued/running/paused/completed/failed/cancelled),
Progress (bar with X/Y count), Started, Duration, Leads Found, Errors
Sort by most recent first
Click job → detail panel:
Full configuration used (filters, source, parameters)
Detailed log (timestamped entries)
Error messages (if any)
Results summary
Job actions: Pause, Resume, Cancel, Retry (for failed)
"Schedule New Job" → modal with:
Job type
Configuration (same as Discover page parameters)
Schedule: once now / once at datetime / recurring (cron expression simplified to
"every day at X" / "every Monday at X" / "every N hours")
PAGE 9: SETTINGS (route: /settings)
Tabbed layout:

Tab "Account":

Profile: name, email, avatar upload
Password change: current, new, confirm
Timezone selector
"Delete My Account" danger button (with typed confirmation)
Tab "Instagram Accounts":

List of connected Instagram accounts:
Username, status (active/challenged/disabled), actions today/limit,
last login, session health
Add account: username + password → system logs in via instagrapi,
saves session
Handle 2FA: if required, show 2FA code input
Remove account
Set daily action limit per account
"Test Connection" button per account
Tab "API Keys":

For each third-party API (Hunter.io, Snov.io, Apollo.io, RapidAPI, etc.):
API name, key input (masked with show/hide toggle), enabled toggle
Daily limit setting
Current usage today / limit
"Test Connection" button
Cost per call display
Tab "Proxies":

Proxy list table: protocol, host:port, username, country, status
(healthy/unhealthy), last used, total requests
Add proxy: protocol dropdown, host, port, username, password
Bulk import: paste text (one per line, format: protocol://user:pass@host:port)
Test all proxies button
Rotation strategy: round-robin / random / least-used (radio buttons)
Tab "Lead Scoring":

List of all scoring criteria, each with:
Description text
Points slider (0-30)
Enabled toggle
Criteria:
Has email visible: default +20
Has phone visible: default +15
Has website in bio: default +10
Has other social links: default +5
Engagement rate > 3%: default +15
Engagement rate 1-3%: default +10
Follower count in target range: default +10 (with min/max inputs)
Located in target country: default +10 (with country multi-select)
Bio contains target keywords: default +5 (with keyword inputs)
Business account: default +5
Posted within 7 days: default +5
"Preview" section: histogram showing score distribution with
current weights applied to existing leads
"Save & Recalculate" button → triggers background job to update all scores
Tab "Data & Privacy":

Data retention: toggle + days input (auto-delete leads older than X days)
"Export All My Data" button → generates complete JSON dump → download
"Delete All Leads" danger button (with confirmation)
Audit log viewer: table of all data access events (paginated)
Tab "Notifications":

Toggle for each notification type:
Job completed (in-app + email)
Job failed (in-app + email)
API budget threshold reached (email)
Daily summary (email)
==========================================================
SECTION 7: DATABASE SCHEMA
Use PostgreSQL 16. Define with SQLAlchemy 2.0 models.

RULES:

Every table: id (UUID, PK, server_default=uuid4), created_at (server_default=now),
updated_at (onupdate=now)
Soft delete (deleted_at TIMESTAMP nullable) on: leads, lists, searches, tags
All FKs indexed automatically
Add explicit indexes on columns used in WHERE, ORDER BY, JOIN
Use PostgreSQL ENUM types for status fields
All timestamps in UTC
JSONB for flexible/dynamic data
PROVIDE COMPLETE SQLAlchemy MODELS FOR THESE 18 TABLES:

users
id, email (unique, not null), password_hash, full_name,
avatar_url, google_id (unique nullable), email_verified (bool default false),
role (enum: admin/user, default user), timezone (default 'UTC'),
settings (JSONB, default {}), last_login_at, created_at, updated_at

leads
id, instagram_user_id (BIGINT, unique, not null),
username (varchar 255, not null), full_name (varchar 255),
profile_pic_url (text), bio (text), external_url (text),
is_verified (bool default false), is_private (bool default false),
is_business (bool default false), account_category (varchar 100),
follower_count (int), following_count (int), media_count (int),
email_from_bio (varchar 255), phone_from_bio (varchar 50),
whatsapp_link (text),
country (varchar 100), city (varchar 100), bio_language (varchar 10),
content_niche (varchar 100), top_hashtags (ARRAY of TEXT),
last_post_date (timestamp), posting_frequency (numeric(5,2)),
engagement_rate (numeric(5,2)), avg_likes (int), avg_comments (int),
lead_score (int default 0), lead_status (enum: new/contacted/responded/converted/lost, default new),
data_completeness (int default 0),
data_source (varchar 100),
source_search_id (FK → searches.id, nullable, SET NULL on delete),
collected_by (FK → users.id, not null),
first_collected_at (timestamp, server_default=now),
last_enriched_at (timestamp nullable),
created_at, updated_at, deleted_at (nullable)

INDEXES: instagram_user_id (unique), username, lead_score, lead_status,
country, city, content_niche, follower_count, engagement_rate,
created_at, collected_by,
GIN index on tsvector(username || ' ' || full_name || ' ' || bio) for full-text search

lead_social_links
id, lead_id (FK → leads.id, CASCADE), platform (enum: twitter/tiktok/
youtube/facebook/linkedin/other), url (text not null),
username_on_platform (varchar 255), created_at, updated_at
INDEX: lead_id, (lead_id + platform unique)

lead_metrics_history
id, lead_id (FK → leads.id, CASCADE), follower_count (int),
following_count (int), media_count (int), engagement_rate (numeric),
avg_likes (int), avg_comments (int), snapshot_date (date not null),
created_at
UNIQUE: (lead_id, snapshot_date)
INDEX: lead_id

lead_notes
id, lead_id (FK → leads.id, CASCADE), user_id (FK → users.id, CASCADE),
content (text not null), created_at, updated_at
INDEX: lead_id, created_at

tags
id, name (varchar 50, not null), color (varchar 7, default '#6B7280'),
user_id (FK → users.id, CASCADE), created_at, updated_at,
deleted_at (nullable)
UNIQUE: (user_id, name) where deleted_at IS NULL

lead_tags
id, lead_id (FK → leads.id, CASCADE), tag_id (FK → tags.id, CASCADE),
tagged_by (FK → users.id, SET NULL), created_at
UNIQUE: (lead_id, tag_id)

lists
id, name (varchar 100, not null), description (text),
color (varchar 7, default '#3B82F6'),
user_id (FK → users.id, CASCADE),
is_smart (bool default false),
smart_filter (JSONB nullable — if smart list, stores filter criteria),
created_at, updated_at, deleted_at (nullable)
INDEX: user_id

list_leads
id, list_id (FK → lists.id, CASCADE), lead_id (FK → leads.id, CASCADE),
added_by (FK → users.id, SET NULL), created_at
UNIQUE: (list_id, lead_id)

searches
id, name (varchar 200, not null), user_id (FK → users.id, CASCADE),
filters (JSONB not null — full filter configuration),
folder (varchar 100 nullable), last_run_at (timestamp nullable),
run_count (int default 0), results_count (int default 0),
created_at, updated_at, deleted_at (nullable)
INDEX: user_id, folder

search_runs
id, search_id (FK → searches.id, SET NULL, nullable),
user_id (FK → users.id, CASCADE),
filters_used (JSONB not null), mode (enum: database/discovery),
results_count (int default 0), new_leads_found (int default 0),
started_at (timestamp), completed_at (timestamp nullable),
status (enum: running/completed/failed),
error_message (text nullable), created_at
INDEX: user_id, search_id, created_at

collection_jobs
id, user_id (FK → users.id, CASCADE),
job_type (enum: discovery/enrichment/refetch/import/export),
status (enum: queued/running/paused/completed/failed/cancelled),
celery_task_id (varchar 255 nullable — links to Celery task),
configuration (JSONB — search filters, target count, method, etc.),
progress_current (int default 0), progress_total (int nullable),
leads_found (int default 0), leads_updated (int default 0),
errors_count (int default 0), error_log (JSONB default []),
search_id (FK → searches.id, SET NULL, nullable),
scheduled_for (timestamp nullable),
started_at (timestamp nullable), completed_at (timestamp nullable),
cancelled_at (timestamp nullable),
created_at, updated_at
INDEX: user_id, status, job_type, created_at, celery_task_id

instagram_accounts
id, user_id (FK → users.id, CASCADE),
ig_username (varchar 255 not null),
ig_password_encrypted (text not null),
session_data (JSONB nullable — instagrapi session dump),
is_active (bool default true),
daily_action_limit (int default 200),
actions_today (int default 0),
last_action_reset (date),
last_login_at (timestamp nullable),
last_challenge_at (timestamp nullable),
status (enum: active/challenged/disabled/rate_limited),
notes (text nullable),
created_at, updated_at
UNIQUE: (user_id, ig_username)

api_configurations
id, user_id (FK → users.id, CASCADE),
api_name (varchar 100 not null),
api_key_encrypted (text not null),
base_url (varchar 500 nullable),
is_enabled (bool default true),
daily_limit (int default 100),
daily_usage (int default 0),
last_reset_date (date),
rate_limit_per_minute (int default 60),
cost_per_call (numeric(10,4) default 0),
total_spend (numeric(10,2) default 0),
last_tested_at (timestamp nullable),
last_test_success (bool nullable),
extra_config (JSONB default {}),
created_at, updated_at
UNIQUE: (user_id, api_name)

api_usage_log
id, user_id (FK → users.id, CASCADE),
api_name (varchar 100), endpoint (varchar 500),
request_params (JSONB nullable),
response_status (int), response_time_ms (int),
estimated_cost (numeric(10,4) default 0),
error_message (text nullable),
created_at
INDEX: user_id, api_name, created_at
(Partition by month on created_at for performance — add comment noting this)

proxy_pool
id, user_id (FK → users.id, CASCADE),
protocol (enum: http/https/socks5),
host (varchar 255 not null), port (int not null),
username (varchar 255 nullable),
password_encrypted (text nullable),
is_enabled (bool default true),
is_healthy (bool default true),
last_used_at (timestamp nullable),
last_health_check (timestamp nullable),
fail_count (int default 0),
total_requests (int default 0),
proxy_country (varchar 100 nullable),
created_at, updated_at
INDEX: user_id, is_enabled, is_healthy

export_history
id, user_id (FK → users.id, CASCADE),
source_type (enum: all_leads/filtered/list),
source_id (varchar 255 nullable — list_id or filter description),
format (enum: csv/xlsx/json),
columns_included (ARRAY of TEXT),
row_count (int), file_size_bytes (bigint nullable),
file_path (varchar 500 — local path or S3 key),
expires_at (timestamp — auto-delete file after 30 days),
created_at
INDEX: user_id, created_at

audit_log
id, user_id (FK → users.id, SET NULL, nullable),
action (varchar 100 — e.g., 'lead.view', 'lead.export', 'lead.delete'),
resource_type (varchar 50 — e.g., 'lead', 'list', 'export'),
resource_id (UUID nullable),
details (JSONB nullable),
ip_address (varchar 45), user_agent (text nullable),
created_at
INDEX: user_id, action, resource_type, created_at
(Partition by month — add comment)

==========================================================
SECTION 8: LEAD SCORING SYSTEM
Default scoring rules (all weights configurable in Settings):

CONTACT AVAILABILITY (max 35 pts):

Has email (from bio or enrichment): +20
Has phone (from bio or enrichment): +15
ONLINE PRESENCE (max 15 pts):

Has website in bio: +10
Has 1+ other social links: +5
ENGAGEMENT (max 15 pts):

Engagement rate > 3%: +15
Engagement rate 1-3%: +10
Engagement rate 0.5-1%: +5
(Only one applies — highest matching)
TARGETING MATCH (max 25 pts):

Follower count in user-defined target range: +10
Located in user-defined target country: +10
Bio contains user-defined target keywords: +5
ACCOUNT QUALITY (max 10 pts):

Is business account: +5
Posted within last 7 days: +5
TOTAL: 100 points max

DISPLAY:

80-100: "Hot" — green badge (#22C55E)
50-79: "Warm" — yellow badge (#EAB308)
20-49: "Cool" — orange badge (#F97316)
0-19: "Cold" — red badge (#EF4444)
IMPLEMENTATION:

Python function: calculate_lead_score(lead, scoring_rules) → int
Runs automatically: on lead creation, on enrichment, on scoring rule change
When rules change: Celery job recalculates ALL lead scores in batches
Score stored denormalized on leads.lead_score for fast queries
data_completeness calculated as: (count of non-null fields / total fields) × 100
==========================================================
SECTION 9: ANTI-DETECTION & SAFETY
FOR INSTAGRAPI (Instagram mobile API):

Session persistence: save/load cl.dump_settings() / cl.load_settings()
Random delays between API calls: random.uniform(2.0, 5.0) seconds
Daily action limits per account (stored in DB, checked before each call)
Reset daily counters at midnight UTC (APScheduler job)
Rotate between Instagram accounts (round-robin)
Exception handling for EVERY instagrapi exception:
LoginRequired → re-login, retry once
ChallengeRequired → mark account as 'challenged', switch to next, alert user
FeedbackRequired → pause 30 min, alert user
PleaseWaitFewMinutes → pause random(5,15) min, retry
RateLimitError → exponential backoff: 5min, 15min, 30min, 1hr
ClientError → log, skip, continue
All others → log with full traceback, skip, continue
Account warmup: new accounts start with lower limits
Day 1-3: 30 actions/day
Day 4-7: 80 actions/day
Day 8+: configurable limit (default 200)
Track success/failure rate per account per hour
If failure rate > 30% in last hour: auto-pause account for 2 hours
FOR THIRD-PARTY APIs:

Respect rate limit headers in responses
Track usage against daily limits (stored in Redis for speed)
Automatic failover: if API A returns error, try API B
Cost tracking per call
FOR DIRECT SCRAPING (if ever used):

Proxy rotation: new proxy every N requests (configurable, default 10)
User-agent rotation: pool of 50+ real browser user agents
Random delays: random.uniform(3.0, 8.0) seconds
Playwright stealth mode (playwright-stealth plugin)
Auto-pause on 3 consecutive failures
Exponential backoff on 429: 60s → 120s → 300s → 900s
Never exceed 60 requests/hour from single IP
Log all requests for debugging
FOR ALL SOURCES:

Global daily budget limit (total API calls across all sources)
Budget warning at 80% usage
Hard stop at 100% usage
In-app notification + optional email alert on any issues
All anti-detection parameters configurable in Settings
==========================================================
SECTION 10: LEGAL & COMPLIANCE
GDPR:

"Export My Data" endpoint: GET /api/v1/users/me/data-export
→ generates JSON of all user data + their leads + notes + settings
"Delete My Account" endpoint: DELETE /api/v1/users/me
→ hard-deletes: user, all their leads, notes, tags, lists, searches,
jobs, API configs, proxies, audit logs. Irreversible. Requires
body: { "confirmation": "DELETE MY ACCOUNT" }
Data retention: configurable auto-delete leads older than N days.
Celery Beat task runs nightly, deletes expired leads (hard delete).
Audit log tracks: every lead view, export, deletion, status change,
enrichment request. Stored with user_id, IP, timestamp.
DATA SECURITY:

Passwords: bcrypt, 12 salt rounds
API keys & Instagram passwords: Fernet symmetric encryption
(key from environment variable ENCRYPTION_KEY)
HTTPS enforced in production
CORS: restrict to frontend origin only
Helmet-equivalent headers (FastAPI middleware)
Rate limiting on auth endpoints: 5 requests/minute per IP
SQL injection: prevented by SQLAlchemy parameterized queries
XSS: prevented by React default escaping + CSP headers
Input validation: Pydantic models on all endpoints
TERMS & PRIVACY:

/terms page with placeholder legal text
/privacy page with placeholder legal text
Note in both pages: "This tool collects publicly available data only.
Users are responsible for compliance with applicable laws and
Instagram's Terms of Service."
ETHICAL:

Check is_private before collecting data. If private: store ONLY
username + is_private=true. Do NOT attempt further collection.
Provide "Remove Lead" function that permanently deletes a profile
from the database (for data subject requests).
==========================================================
SECTION 11: COMPLETE API ENDPOINT LIST
Base URL: /api/v1
All endpoints return JSON.
Auth endpoints are public; all others require valid JWT.
Response format: { "success": bool, "data": ..., "error": ... }

--- AUTH ---
POST /auth/register — Register new user (name, email, password) → user + tokens
POST /auth/login — Login (email, password) → user + tokens
POST /auth/logout — Logout (invalidate refresh token)
POST /auth/refresh — Refresh access token (refresh token in cookie) → new tokens
POST /auth/forgot-password — Request password reset (email) → sends email
POST /auth/reset-password — Reset password (token, new_password)
GET /auth/google — Initiate Google OAuth flow
GET /auth/google/callback — Google OAuth callback → user + tokens
GET /auth/me — Get current user profile

--- LEADS ---
GET /leads — List leads (query params: page, per_page, sort_by, sort_order,
search, status, country, city, niche, min_followers, max_followers,
min_score, max_score, has_email, has_phone, has_website,
is_business, tag_ids, list_id, date_from, date_to)
→ paginated leads list with total count
POST /leads — Create lead manually (username or full data) → lead object
GET /leads/:id — Get single lead with all details (notes, tags, social links, history)
PUT /leads/:id — Update lead (status, manual fields)
DELETE /leads/:id — Soft-delete lead
POST /leads/bulk-import — Upload CSV of usernames → creates import job → job object
POST /leads/bulk-action — Bulk operation (body: { lead_ids, action, params })
Actions: change_status, add_tags, remove_tags, add_to_list,
remove_from_list, delete, enrich
POST /leads/:id/enrich — Trigger enrichment for single lead → enrichment job
GET /leads/:id/similar — Get similar leads (same niche + location + follower range)
POST /leads/fetch-by-username — Fetch Instagram data for username → creates/updates lead
POST /leads/recalculate-scores — Recalculate all lead scores (background job) → job

--- LEAD NOTES ---
GET /leads/:id/notes — List notes for lead (sorted by created_at desc)
POST /leads/:id/notes — Add note (content) → note object
PUT /leads/:id/notes/:noteId — Update note
DELETE /leads/:id/notes/:noteId — Delete note

--- LEAD TAGS ---
POST /leads/:id/tags — Add tag to lead (tag_id or new tag name) → lead_tag
DELETE /leads/:id/tags/:tagId — Remove tag from lead

--- TAGS ---
GET /tags — List all tags for current user
POST /tags — Create new tag (name, color) → tag
PUT /tags/:id — Update tag (name, color)
DELETE /tags/:id — Soft-delete tag (removes from all leads)

--- LISTS ---
GET /lists — List all lists for current user (with lead counts)
POST /lists — Create list (name, description, color) → list
GET /lists/:id — Get list details with lead count and stats
PUT /lists/:id — Update list (name, description, color)
DELETE /lists/:id — Soft-delete list (doesn't delete leads in it)
GET /lists/:id/leads — Get leads in list (same query params as GET /leads)
POST /lists/:id/leads — Add leads to list (body: { lead_ids: [] })
DELETE /lists/:id/leads — Remove leads from list (body: { lead_ids: [] })

--- SEARCHES ---
GET /searches — List saved searches (with folder grouping)
POST /searches — Save search preset (name, filters, folder) → search
GET /searches/:id — Get search details
PUT /searches/:id — Update search (name, filters, folder)
DELETE /searches/:id — Soft-delete search
POST /searches/:id/run — Execute saved search against database → results
POST /searches/:id/discover — Start discovery job using saved search filters → job
GET /searches/:id/history — List previous runs of this search

--- JOBS ---
GET /jobs — List all jobs (query: status, type, page, per_page)
POST /jobs — Create new collection/enrichment job (configuration) → job
GET /jobs/:id — Get job details (including log)
PUT /jobs/:id/pause — Pause running job
PUT /jobs/:id/resume — Resume paused job
PUT /jobs/:id/cancel — Cancel job
POST /jobs/:id/retry — Retry failed job

--- DISCOVERY (convenience endpoints that create jobs) ---
POST /discover/by-hashtag — Find users by hashtag(s) → creates job → job
POST /discover/by-location — Find users by location → creates job → job
POST /discover/by-seed — Find followers of seed account(s) → creates job → job
POST /discover/by-search — Search users by keyword → creates job → job

--- EXPORTS ---
POST /exports — Create export (source, format, columns) → starts generation → export record
GET /exports — List export history
GET /exports/:id — Get export details
GET /exports/:id/download — Download export file

--- DASHBOARD ---
GET /dashboard/stats — Get KPI numbers (total leads, with email, with phone, avg score)
GET /dashboard/charts — Get chart data (by country, by niche, by status, over time, score distribution)
GET /dashboard/recent — Get recent activity feed
GET /dashboard/jobs — Get active jobs summary

--- SETTINGS ---
GET /settings — Get all settings for current user
PUT /settings — Update settings

--- INSTAGRAM ACCOUNTS ---
GET /settings/instagram-accounts — List connected IG accounts
POST /settings/instagram-accounts — Add IG account (username, password) → test login → account
PUT /settings/instagram-accounts/:id — Update (limits, notes)
DELETE /settings/instagram-accounts/:id — Remove IG account
POST /settings/instagram-accounts/:id/test — Test connection
POST /settings/instagram-accounts/:id/challenge — Submit challenge code

--- API CONFIGURATIONS ---
GET /settings/api-configs — List API configurations
POST /settings/api-configs — Add API config (name, key, settings)
PUT /settings/api-configs/:id — Update API config
DELETE /settings/api-configs/:id — Remove API config
POST /settings/api-configs/:id/test — Test API connection

--- PROXIES ---
GET /settings/proxies — List proxies
POST /settings/proxies — Add proxy (or bulk add)
PUT /settings/proxies/:id — Update proxy
DELETE /settings/proxies/:id — Remove proxy
POST /settings/proxies/test — Test all proxies → health results
PUT /settings/proxies/rotation — Update rotation strategy

--- SCORING ---
GET /settings/scoring — Get scoring rules
PUT /settings/scoring — Update scoring rules → triggers recalculation job
GET /settings/scoring/preview — Preview score distribution with proposed weights

--- COMPLIANCE ---
GET /users/me/data-export — Export all user data (GDPR)
DELETE /users/me — Delete account and all data (GDPR)
GET /audit-log — View audit log (paginated, admin or own data)

--- WEBSOCKET ---
WS /ws — WebSocket connection for real-time updates
Events emitted:
- job:progress (job_id, current, total, latest_lead)
- job:completed (job_id, summary)
- job:failed (job_id, error)
- job:paused (job_id)
- lead:created (lead summary)
- notification (type, message)

==========================================================
SECTION 12: IMPLEMENTATION PHASES
PHASE 1 — MVP (Week 1-4):

Week 1: Foundation

Project structure setup (monorepo with /backend and /frontend)
Docker Compose: PostgreSQL 16, Redis 7, backend (FastAPI), frontend (Next.js),
Celery worker, Celery Beat
All SQLAlchemy models + Alembic initial migration
Auth system: register, login, JWT with refresh, Google OAuth, /me endpoint
Frontend: layout shell (sidebar, header, dark mode), auth pages, route guards
Week 2: Core Lead Management

Backend: full CRUD for leads, notes, tags, lists (all endpoints)
Frontend: Leads table page (TanStack Table with sort, filter, pagination)
Frontend: Lead detail slide-over panel
Frontend: Manual lead add (paste username → API call → store)
Frontend: Bulk import (CSV upload → queue job)
Frontend: Notes and tags CRUD in lead detail
Frontend: Lists page with create/view/manage
Week 3: Discovery & Collection

Backend: instagrapi integration (adapter pattern)
Connect Instagram account (login, session save)
Search users by keyword
Get user profile data
Get hashtag posts → extract users
Get followers of seed account
Backend: Celery tasks for each discovery method
Backend: WebSocket for real-time job progress
Backend: API usage logging + cost tracking
Frontend: Discover page with method selection + filters
Frontend: Real-time progress display during collection
Frontend: Jobs page (list, detail, pause/cancel)
Week 4: Dashboard, Export, Polish

Backend: dashboard stats + charts endpoints
Backend: export generation (CSV, JSON, Excel via pandas)
Backend: lead scoring calculation
Frontend: Dashboard page with charts (Recharts)
Frontend: Export page with wizard + history
Frontend: Settings page (Instagram accounts, API keys, scoring, proxies)
Error handling: every endpoint returns proper errors
Loading states: skeleton loaders on every data-fetching component
Empty states: meaningful messages + CTAs when no data
Toast notifications for all actions (success, error)
Deploy: Docker Compose production config + deployment instructions
PHASE 2 — Power Features (Week 5-8):

Advanced filter combinations with AND/OR visual builder
Saved searches with folders
Smart lists (auto-populated by filter criteria)
Enrichment integrations (Hunter.io, Snov.io)
Link-in-bio parser (resolve Linktree/Beacons URLs for contact info)
Proxy rotation system
Scheduled jobs (recurring discovery at set times)
Data freshness tracking + scheduled re-enrichment
Advanced export (scheduled exports, Google Sheets)
More dashboard charts + date range selectors
PHASE 3 — Scale & AI (Week 9-12):

AI niche detection from bio text (OpenAI API or local model)
Fake/bot account detection (follower:following ratio, engagement patterns)
Similar account suggestions
Multi-user/team features (invite, roles, lead assignment)
Email outreach integration (templates, drip sequences)
CRM kanban board for lead pipeline
Browser extension (Chrome — save profiles while browsing Instagram)
Performance optimization (query optimization, caching, pagination tuning)
API access for power users + webhook system
==========================================================
SECTION 13: WHAT TO DELIVER RIGHT NOW
Generate ALL of the following, in this exact order:

COMPLETE PROJECT FOLDER STRUCTURE
Every folder and file path for the full project.
Use monorepo structure with /backend (Python) and /frontend (Next.js).

DOCKER COMPOSE FILE
Complete docker-compose.yml that runs: PostgreSQL, Redis,
FastAPI backend, Celery worker, Celery beat, Next.js frontend.
All services connected. Health checks. Volume mounts for development.

ENVIRONMENT VARIABLES
Complete .env.example with EVERY variable, grouped and commented.

COMPLETE DATABASE MODELS
Full SQLAlchemy 2.0 models file(s) for all 18 tables.
Include all relationships, indexes, enums, and constraints.
Plus Alembic configuration and initial migration.

BACKEND: ALL CORE FILES

FastAPI app setup (main.py) with middleware, CORS, error handlers
Auth system: routes, dependencies, JWT utilities, password hashing
All API routers with complete endpoint implementations
Pydantic schemas for all requests/responses
Celery configuration + task definitions
instagrapi service layer (adapter pattern)
Lead scoring service
Export service (pandas-based)
WebSocket manager
Encryption utility for API keys
Logging configuration
FRONTEND: ALL CORE FILES

Next.js app setup with layout, providers, theme
Auth pages (login, register)
Dashboard page with charts
Discover page
Leads table page with TanStack Table
Lead detail slide-over component
Lists page
Exports page
Jobs page
Settings page (all tabs)
All reusable components (sidebar, header, modals, forms, etc.)
API client (Axios/fetch wrapper with auth interceptor)
React Query hooks for all API endpoints
WebSocket connection hook
STEP-BY-STEP SETUP INSTRUCTIONS
Terminal commands to go from zero to running application.
Including: clone, install, configure, migrate, seed, run.

DO NOT:

Skip any file. Every file must be complete and runnable.
Use placeholder comments like "// implement this" or "# TODO"
Say "add more endpoints as needed" — include ALL endpoints now.
Skip error handling — every function handles errors.
Skip loading/empty states — every component handles them.
Provide partial implementations — finish every function.