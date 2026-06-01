import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from backend.database import get_db
from backend.dependencies.security import get_current_user, get_current_doctor
from backend.models import Doctor, Appointment, User
from backend.schemas import DoctorResponse

router = APIRouter(prefix="/doctors", tags=["Doctors"])

@router.get("", response_model=List[DoctorResponse])
def get_doctors(
    specialty: Optional[str] = Query(None, description="Filter by doctor specialty"),
    min_rating: Optional[float] = Query(None, description="Filter by minimum rating"),
    min_experience: Optional[int] = Query(None, description="Filter by minimum experience in years"),
    db: Session = Depends(get_db)
):
    """
    Get all doctors with optional filters for specialty, rating, and experience.
    """
    query = db.query(Doctor).join(User, Doctor.user_id == User.id)
    
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f"%{specialty}%"))
    if min_rating is not None:
        query = query.filter(Doctor.rating >= min_rating)
    if min_experience is not None:
        query = query.filter(Doctor.experience_years >= min_experience)
        
    return query.all()

@router.get("/{doctor_id}", response_model=DoctorResponse)
def get_doctor_profile(doctor_id: int, db: Session = Depends(get_db)):
    """
    Get detailed profile of a single doctor by ID.
    """
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    return doctor

@router.get("/{doctor_id}/slots", response_model=List[str])
def get_available_slots(doctor_id: int, date_str: str, db: Session = Depends(get_db)):
    """
    Get available time slots for a doctor on a specific date (YYYY-MM-DD).
    Calculates day of the week, checks doctor's weekly calendar availability,
    and removes slots already booked for that day.
    """
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
        
    try:
        target_date = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD.")
        
    # Get day name (e.g. "Monday")
    day_name = target_date.strftime("%A")
    
    # Get doctor's default availability list for that day
    # doctor.availability is a dictionary e.g. {"Monday": ["09:00 - 09:30", "10:00 - 10:30"], ...}
    availability = doctor.availability or {}
    
    # If database loaded JSON as string, parse it
    if isinstance(availability, str):
        try:
            availability = json.loads(availability)
        except json.JSONDecodeError:
            availability = {}
            
    day_slots = availability.get(day_name, [])
    
    # Get all active (not cancelled) booked appointments for this doctor on this date
    booked_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_id,
        Appointment.date == date_str,
        Appointment.status != "cancelled"
    ).all()
    
    booked_slots = {app.slot for app in booked_appointments}
    
    # Filter out booked slots
    available_slots = [slot for slot in day_slots if slot not in booked_slots]
    
    return available_slots
