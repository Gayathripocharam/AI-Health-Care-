import uvicorn
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
from fastapi.staticfiles import StaticFiles

from backend.config import settings
from backend.database import engine, Base, get_db
from backend.models import User, Doctor
from backend.routes import auth, doctors, appointments, ai, payments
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

# Dynamic Doctor Data Seeding
def seed_doctor_profiles(db: Session):
    if db.query(Doctor).count() > 0:
        return
        
    print("Database is empty. Seeding initial doctor profiles...")
    doctors_data = [
        {
            "uid": "doc_jenkins_uid",
            "name": "Dr. Sarah Jenkins",
            "email": "sarah.jenkins@healthcare.com",
            "specialty": "General Physician",
            "experience_years": 10,
            "bio": "Dr. Jenkins has over a decade of experience in family medicine, focusing on preventative care, general wellness, and primary health issues.",
            "fees": 450.0,
            "rating": 4.8,
            "availability": {
                "Monday": ["09:00 - 09:30", "10:00 - 10:30", "11:00 - 11:30", "14:00 - 14:30"],
                "Tuesday": ["09:00 - 09:30", "10:00 - 10:30", "15:00 - 15:30", "16:00 - 16:30"],
                "Wednesday": ["09:00 - 09:30", "10:00 - 10:30", "11:00 - 11:30", "14:00 - 14:30"],
                "Thursday": ["09:00 - 09:30", "10:00 - 10:30", "15:00 - 15:30", "16:00 - 16:30"],
                "Friday": ["09:00 - 09:30", "10:00 - 10:30", "11:00 - 11:30"]
            }
        },
        {
            "uid": "doc_sharma_uid",
            "name": "Dr. Amit Sharma",
            "email": "amit.sharma@healthcare.com",
            "specialty": "Dermatologist",
            "experience_years": 8,
            "bio": "Expert in treating complex skin conditions, acne, eczema, allergies, and performing dermatological check-ups via virtual screening.",
            "fees": 600.0,
            "rating": 4.9,
            "availability": {
                "Monday": ["14:00 - 14:30", "15:00 - 15:30", "16:00 - 16:30"],
                "Tuesday": ["11:00 - 11:30", "12:00 - 12:30", "14:00 - 14:30"],
                "Thursday": ["14:00 - 14:30", "15:00 - 15:30", "16:00 - 16:30"],
                "Saturday": ["09:00 - 09:30", "10:00 - 10:30", "11:00 - 11:30"]
            }
        },
        {
            "uid": "doc_rostova_uid",
            "name": "Dr. Elena Rostova",
            "email": "elena.rostova@healthcare.com",
            "specialty": "Cardiologist",
            "experience_years": 15,
            "bio": "Dr. Rostova specializes in cardiovascular healthcare, hypertension, arrhythmia management, and digital health monitoring.",
            "fees": 800.0,
            "rating": 5.0,
            "availability": {
                "Monday": ["10:00 - 10:30", "11:00 - 11:30"],
                "Wednesday": ["10:00 - 10:30", "11:00 - 11:30", "14:00 - 14:30"],
                "Friday": ["10:00 - 10:30", "11:00 - 11:30", "15:00 - 15:30"]
            }
        },
        {
            "uid": "doc_vance_uid",
            "name": "Dr. Marcus Vance",
            "email": "marcus.vance@healthcare.com",
            "specialty": "Pediatrician",
            "experience_years": 12,
            "bio": "Caring and compassionate care for infants, children, and adolescents. Specializes in developmental checks and pediatric wellness.",
            "fees": 500.0,
            "rating": 4.7,
            "availability": {
                "Tuesday": ["09:00 - 09:30", "10:00 - 10:30", "14:00 - 14:30"],
                "Wednesday": ["09:00 - 09:30", "10:00 - 10:30"],
                "Thursday": ["09:00 - 09:30", "10:00 - 10:30", "14:00 - 14:30"],
                "Friday": ["14:00 - 14:30", "15:00 - 15:30"]
            }
        }
    ]
    
    for doc_data in doctors_data:
        # Create user
        user = User(
            id=doc_data["uid"],
            email=doc_data["email"],
            name=doc_data["name"],
            role="doctor"
        )
        db.add(user)
        db.commit()
        
        # Create doctor profile
        doctor = Doctor(
            user_id=doc_data["uid"],
            specialty=doc_data["specialty"],
            experience_years=doc_data["experience_years"],
            bio=doc_data["bio"],
            fees=doc_data["fees"],
            rating=doc_data["rating"],
            availability=doc_data["availability"]
        )
        db.add(doctor)
        db.commit()
    print("Doctor profiles seeded successfully!")

# Seed on startup using database session
db = next(get_db())
try:
    seed_doctor_profiles(db)
finally:
    db.close()

# Aggregate and Mount routers
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(ai.router)
app.include_router(payments.router)

# Mount the static frontend directory at the root "/"
# Visiting http://127.0.0.1:8000 will automatically serve the landing index.html,
# and relative requests to CSS/JS will be handled flawlessly by FastAPI!
frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
else:
    print(f"Warning: Frontend assets directory not found at '{frontend_path}'")

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8080, reload=True)
