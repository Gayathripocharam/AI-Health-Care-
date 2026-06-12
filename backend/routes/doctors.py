import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from backend.database import get_db
from backend.dependencies.security import get_current_user, get_current_doctor
from backend.models import Doctor, Appointment, User, DoctorAvailability, Review
from backend.schemas import DoctorResponse, ReviewCreate, ReviewResponse
from fastapi_cache.decorator import cache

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
    
    # Query DoctorAvailability for this day
    availabilities = db.query(DoctorAvailability).filter(
        DoctorAvailability.doctor_id == doctor_id,
        DoctorAvailability.weekday == day_name
    ).all()
    
    # Simple generation of slots based on start/end time
    # E.g., start_time="09:00", end_time="12:00" -> "09:00 - 09:30", etc.
    # To keep it simple and backwards compatible, we'll generate 30m slots.
    day_slots = []
    for avail in availabilities:
        # VERY basic mock mapping for 30 min slots
        start_hour = int(avail.start_time.split(":")[0])
        end_hour = int(avail.end_time.split(":")[0])
        for hour in range(start_hour, end_hour):
            day_slots.append(f"{hour:02d}:00 - {hour:02d}:30")
            day_slots.append(f"{hour:02d}:30 - {hour+1:02d}:00")
            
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

@router.get("/{doctor_id}/reviews", response_model=List[ReviewResponse])
def get_doctor_reviews(doctor_id: int, db: Session = Depends(get_db)):
    """
    Get all reviews for a specific doctor.
    """
    reviews = db.query(Review).filter(Review.doctor_id == doctor_id).order_by(Review.created_at.desc()).all()
    return reviews

@router.post("/{doctor_id}/reviews", response_model=ReviewResponse)
def create_doctor_review(
    doctor_id: int,
    review_data: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit a review for a doctor. Requires a completed appointment.
    """
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can leave reviews.")
        
    # Verify appointment belongs to patient and is completed
    appointment = db.query(Appointment).filter(
        Appointment.id == review_data.appointment_id,
        Appointment.patient_id == current_user.id,
        Appointment.doctor_id == doctor_id,
        Appointment.status == "completed"
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=400, detail="Cannot review. You must have a completed appointment with this doctor.")
        
    # Check if review already exists
    existing = db.query(Review).filter(
        Review.appointment_id == review_data.appointment_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted a review for this appointment.")
        
    new_review = Review(
        patient_id=current_user.id,
        doctor_id=doctor_id,
        appointment_id=review_data.appointment_id,
        rating=review_data.rating,
        comment=review_data.comment
    )
    
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    # Optional: Update doctor's average rating here if desired, or let it calculate dynamically.
    # For now, it's fine just inserting the review.
    
    return new_review
