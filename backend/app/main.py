import json
import logging
import time
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import Base, SessionLocal, engine, get_db
from app.routers import activity, ai, auth_router, bikes, calls, customers, dashboard, deals, messages, notes, tasks, teams, users


class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_entry = {
            "timestamp": self.formatTime(record),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if hasattr(record, "extra"):
            log_entry.update(record.extra)
        return json.dumps(log_entry)


_handler = logging.StreamHandler()
_handler.setFormatter(JSONFormatter() if settings.environment != "development" else
                      logging.Formatter("%(asctime)s | %(levelname)-7s | %(name)s | %(message)s"))
logging.basicConfig(level=getattr(logging, settings.log_level.upper(), logging.INFO), handlers=[_handler])
logger = logging.getLogger("drivex")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting DriveX CRM — environment=%s", settings.environment)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from app.repositories.bike_repository import BikeRepository
        BikeRepository(db).seed_if_empty()
        from app.seed import seed_database
        seed_database(db)
        logger.info("Database seeded with demo data")
    finally:
        db.close()
    yield
    logger.info("Shutting down DriveX CRM")


app = FastAPI(
    title="DriveX CRM API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.environment != "production" else None,
    redoc_url=None,
)


# CORS — restrict origins in production
origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if settings.environment != "development" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Security headers middleware
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


# Rate limiting middleware (simple in-memory)
request_counts = {}

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    if request.url.path.startswith("/health"):
        return await call_next(request)
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window = 60
    min_requests = settings.rate_limit_per_minute
    key = f"{client_ip}:{int(now // window)}"
    count = request_counts.get(key, 0)
    if count >= min_requests:
        return JSONResponse(
            status_code=429,
            content={"error": "Too many requests", "code": 429, "retry_after": window},
        )
    request_counts[key] = count + 1
    # Clean old entries every 100 requests
    if len(request_counts) > 10000:
        cutoff = int(now // window)
        request_counts.clear()
    return await call_next(request)


# Global exception handler
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    logger.warning("HTTP %s on %s %s: %s", exc.status_code, request.method, request.url.path, exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "code": exc.status_code},
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error on %s %s: %s", request.method, request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "code": 500},
    )


# Register routers
app.include_router(auth_router.router)
app.include_router(customers.router)
app.include_router(notes.router)
app.include_router(ai.router)
app.include_router(activity.router)
app.include_router(deals.router)
app.include_router(tasks.router)
app.include_router(dashboard.router)
app.include_router(users.router)
app.include_router(teams.router)
app.include_router(calls.router)
app.include_router(messages.router)
app.include_router(bikes.router)

_start_time = time.time()

@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception:
        db_status = "unhealthy"
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "database": db_status,
        "environment": settings.environment,
        "version": "1.0.0",
        "uptime_seconds": int(time.time() - _start_time),
    }
