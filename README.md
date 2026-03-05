# LeadLens — Instagram Lead Generation Platform

> Discover, collect, and manage Instagram leads with an intelligent scoring system.

## Quick Start

### Prerequisites
- **Docker Desktop** (recommended) or:
  - Python 3.11+
  - Node.js 18+
  - PostgreSQL 16
  - Redis 7

### Option A: Docker (Recommended)
```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env with your values

# 2. Start all services
docker compose up -d

# 3. Run database migrations
docker compose exec backend alembic upgrade head

# 4. Open the app
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs
```

### Option B: Local Development
```bash
# 1. Start PostgreSQL and Redis (via Homebrew or Docker)
brew services start postgresql@16
brew services start redis

# 2. Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev

# 4. Celery Worker (new terminal)
cd backend
celery -A app.celery_app worker --loglevel=info

# 5. Open the app
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/docs
```

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Python 3.11, FastAPI, SQLAlchemy 2.0|
| Frontend   | Next.js 14, TypeScript, Tailwind CSS|
| Database   | PostgreSQL 16                       |
| Cache/Queue| Redis 7, Celery                     |
| Instagram  | instagrapi (mobile API)             |

## Project Structure
```
LeadLens/
├── backend/           # FastAPI + Celery backend
│   ├── app/          # Application code
│   │   ├── api/      # API routes
│   │   ├── models/   # SQLAlchemy models (18 tables)
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic
│   │   └── utils/    # Utilities
│   └── alembic/      # Database migrations
├── frontend/          # Next.js 14 frontend
│   └── src/
│       ├── app/      # Pages (App Router)
│       ├── components/# React components
│       ├── lib/      # API client
│       └── stores/   # Zustand stores
└── docker-compose.yml
```
