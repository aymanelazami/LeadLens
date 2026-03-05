"""
LeadLens — FastAPI Application Entry Point.

Sets up the FastAPI app with middleware, CORS, error handlers, and mounts the API router.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.router import api_router
from app.api.v1.instagram import router as instagram_router
from app.api.v1.discovery import router as discovery_router
from app.config import settings
from app.exceptions import LeadLensException


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    # Startup
    print("🔍 LeadLens starting up...")
    yield
    # Shutdown
    print("🔍 LeadLens shutting down...")


app = FastAPI(
    title="LeadLens API",
    description="Instagram Lead Generation & Management Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# --- CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Global Exception Handlers ---
@app.exception_handler(LeadLensException)
async def leadlens_exception_handler(request: Request, exc: LeadLensException):
    """Handle custom application exceptions."""
    return JSONResponse(
        status_code=400,
        content={"success": False, "error": exc.message},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions."""
    print(f"[ERROR] Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"success": False, "error": "An internal server error occurred"},
    )


# --- Mount API Router ---
app.include_router(api_router)
app.include_router(instagram_router, prefix="/api/v1")
app.include_router(discovery_router, prefix="/api/v1")


# --- Health Check ---
@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "leadlens-api"}


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint — redirect info."""
    return {
        "service": "LeadLens API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }
