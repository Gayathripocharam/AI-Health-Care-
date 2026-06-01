from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List
import uuid

from backend.database import get_db
from backend.models import Appointment, Doctor, User, Prescription
from backend.schemas import AppointmentCreate, AppointmentResponse, PrescriptionCreate, PrescriptionResponse
from backend.dependencies.security import get_current_user
from backend.limiter import limiter

router = APIRouter(prefix="/appointments", tags=["Appointments"])

@router.post("", response_model=AppointmentResponse)
@limiter.limit("10/minute")
def create_appointment(
    request: Request,
    payload: AppointmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new appointment for the logged-in patient.
    Status starts as "pending", payment_status as "pending".
    """
    # 1. Verify doctor exists
    doctor = db.query(Doctor).filter(Doctor.id == payload.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
        
    # 2. Check if the slot is already booked for this doctor
    existing_appointment = db.query(Appointment).filter(
        Appointment.doctor_id == payload.doctor_id,
        Appointment.date == payload.date,
        Appointment.slot == payload.slot,
        Appointment.status != "cancelled"
    ).first()
    
    if existing_appointment:
        raise HTTPException(
            status_code=400,
            detail="This appointment slot has already been booked"
        )
        
    # 3. Create the appointment with a unique Jitsi video room ID
    video_room_id = f"healthcare-consultation-{uuid.uuid4().hex[:12]}"
    
    new_appointment = Appointment(
        patient_id=current_user.id,
        doctor_id=payload.doctor_id,
        date=payload.date,
        slot=payload.slot,
        status="pending",
        payment_status="pending",
        video_room_id=video_room_id
    )
    
    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)
    
    return new_appointment

@router.get("", response_model=List[AppointmentResponse])
def get_user_appointments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all appointments for the logged-in patient or doctor.
    """
    if current_user.role == "doctor":
        if not current_user.doctor_profile:
            raise HTTPException(status_code=404, detail="Doctor profile not found")
        appointments = db.query(Appointment).filter(
            Appointment.doctor_id == current_user.doctor_profile.id
        ).order_by(Appointment.created_at.desc()).all()
    else:
        appointments = db.query(Appointment).filter(
            Appointment.patient_id == current_user.id
        ).order_by(Appointment.created_at.desc()).all()
    
    return appointments

@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment_details(
    appointment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get details of a single appointment.
    """
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.patient_id == current_user.id
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    return appointment

@router.post("/{appointment_id}/cancel", response_model=AppointmentResponse)
def cancel_appointment(
    appointment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Cancel an appointment. Both patient and doctor can cancel.
    """
    if current_user.role == "doctor":
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id,
            Appointment.doctor_id == current_user.doctor_profile.id
        ).first()
    else:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id,
            Appointment.patient_id == current_user.id
        ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    if appointment.status == "completed":
        raise HTTPException(status_code=400, detail="Cannot cancel a completed appointment")
        
    appointment.status = "cancelled"
    db.commit()
    db.refresh(appointment)
    
    return appointment

@router.post("/{appointment_id}/prescriptions", response_model=PrescriptionResponse)
def create_prescription(
    appointment_id: str,
    payload: PrescriptionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a prescription for an appointment. Only doctors can do this.
    """
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can write prescriptions")
        
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.doctor_id == current_user.doctor_profile.id
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    if appointment.prescription:
        raise HTTPException(status_code=400, detail="Prescription already exists for this appointment")
        
    new_prescription = Prescription(
        appointment_id=appointment_id,
        medicines=payload.medicines,
        notes=payload.notes
    )
    
    # Mark appointment as completed since prescription is given
    appointment.status = "completed"
    
    db.add(new_prescription)
    db.commit()
    db.refresh(new_prescription)
    
    return new_prescription

@router.get("/{appointment_id}/prescriptions", response_model=PrescriptionResponse)
def get_prescription(
    appointment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get the prescription for an appointment. Both doctor and patient can read it.
    """
    if current_user.role == "doctor":
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id,
            Appointment.doctor_id == current_user.doctor_profile.id
        ).first()
    else:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id,
            Appointment.patient_id == current_user.id
        ).first()
        
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    if not appointment.prescription:
        raise HTTPException(status_code=404, detail="Prescription not found")
        
    return appointment.prescription
