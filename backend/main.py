import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
from fastapi.staticfiles import StaticFiles
from fastapi_cache import FastAPICache
from fastapi_cache.backends.inmemory import InMemoryBackend

from backend.config import settings
from backend.database import engine, Base, get_db
from backend.models import User, Doctor
from backend.routes import auth, doctors, appointments, ai, payments, records, admin
from backend.limiter import limiter
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler
from slowapi.middleware import SlowAPIMiddleware

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Healthcare Telemedicine Platform API",
    description="Backend API powering doctor consultations, appointments, payments, and AI symptom analysis.",
    version="1.0.0"
)

@app.on_event("startup")
async def startup_event():
    # Using InMemoryBackend for local testing since Docker/Redis is not installed
    FastAPICache.init(InMemoryBackend(), prefix="healthcare-cache")

@app.get("/health", tags=["System"])
def health_check():
    """
    Health check endpoint for uptime monitoring and deployment verifications (e.g. Render).
    """
    return {"status": "healthy"}

# Initialize Limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Optional Auth Middleware for Global Request interception
from backend.middleware.auth_middleware import AuthMiddleware
app.add_middleware(AuthMiddleware)

# Request Logging Middleware
from backend.middleware.logging_middleware import LoggingMiddleware
app.add_middleware(LoggingMiddleware)

# Database seeding is now handled by seed_database.py

# Aggregate and Mount routers
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(ai.router)
app.include_router(payments.router)
app.include_router(records.router)
app.include_router(admin.router)

# Mount the static frontend directory at the root "/"
# Mount uploads directory first so it's not intercepted by frontend
uploads_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))
os.makedirs(uploads_path, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")
# Visiting http://127.0.0.1:8000 will automatically serve the landing index.html,
# and relative requests to CSS/JS will be handled flawlessly by FastAPI!
frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
else:
    print(f"Warning: Frontend assets directory not found at '{frontend_path}'")

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8080, reload=True)
