from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date

from backend.database import get_db
from backend.models import User, Doctor, Appointment, Payment, AIChat

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    """
    Get key metrics and chart data for the Admin Analytics Dashboard.
    """
    total_users = db.query(User).filter(User.role == "patient").count()
    total_doctors = db.query(Doctor).count()
    
    # Appointments Today
    today_str = date.today().isoformat()
    appointments_today = db.query(Appointment).filter(Appointment.date == today_str).count()
    
    # Total Revenue (sum of completed payments)
    revenue_result = db.query(func.sum(Payment.amount)).filter(Payment.status == "completed").scalar()
    total_revenue = revenue_result / 100.0 if revenue_result else 0.0 # assuming stored in paise
    
    # AI Consultations
    total_ai_consults = db.query(AIChat).count()
    
    # Average Doctor Rating
    avg_rating_result = db.query(func.avg(Doctor.rating)).scalar()
    avg_rating = float(avg_rating_result) if avg_rating_result else 0.0
    
    # --- TREND DATA FOR CHARTS ---
    # Doctor Distribution
    specialties = db.query(Doctor.specialty, func.count(Doctor.id)).group_by(Doctor.specialty).all()
    distribution_labels = [s[0] for s in specialties]
    distribution_data = [s[1] for s in specialties]
    
    # Fake 30-day revenue and bookings trend for the portfolio (since we just seeded data across random dates)
    # To make the chart look good, we'll fetch actual appointments grouped by date
    daily_bookings = db.query(Appointment.date, func.count(Appointment.id)).group_by(Appointment.date).order_by(Appointment.date.desc()).limit(14).all()
    
    # Reverse to make chronological
    daily_bookings.reverse()
    
    trend_labels = [b[0] for b in daily_bookings]
    trend_appointments = [b[1] for b in daily_bookings]
    
    # Mocking revenue trend to follow bookings loosely for portfolio visual appeal
    trend_revenue = [b * 500 for b in trend_appointments]

    return {
        "metrics": {
            "total_users": total_users,
            "total_doctors": total_doctors,
            "appointments_today": appointments_today,
            "total_revenue": total_revenue,
            "ai_consultations": total_ai_consults,
            "average_rating": round(avg_rating, 1)
        },
        "charts": {
            "trend_labels": trend_labels,
            "trend_appointments": trend_appointments,
            "trend_revenue": trend_revenue,
            "distribution_labels": distribution_labels,
            "distribution_data": distribution_data
        }
    }
