from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from backend.config import settings
from backend.database import get_db
from backend.models import Appointment, Payment, User
from backend.schemas import PaymentVerify, PaymentResponse
from backend.dependencies.security import get_current_user
from backend.services.payment_service import create_order, verify_signature
from backend.limiter import limiter

router = APIRouter(prefix="/payments", tags=["Payments"])

@router.post("/order/{appointment_id}")
@limiter.limit("5/minute")
def create_payment_order(
    request: Request,
    appointment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Creates a Razorpay payment order for the specified appointment.
    Retrieves the doctor's fee, communicates with Razorpay, and records the order.
    """
    # 1. Fetch appointment details
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.patient_id == current_user.id
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    if appointment.payment_status == "completed":
        raise HTTPException(status_code=400, detail="Appointment is already paid for")
        
    doctor = appointment.doctor
    amount_in_rupees = doctor.fees if doctor else 500.0
    
    # 2. Call service layer
    order_data = create_order(amount_in_rupees, receipt_id=appointment_id)
    order_id = order_data["order_id"]
    amount_in_paise = order_data["amount"]
        
    # Check if a payment record already exists for this appointment
    db_payment = db.query(Payment).filter(Payment.appointment_id == appointment_id).first()
    if db_payment:
        db_payment.razorpay_order_id = order_id
        db_payment.status = "pending"
    else:
        db_payment = Payment(
            appointment_id=appointment_id,
            razorpay_order_id=order_id,
            amount=amount_in_rupees,
            status="pending"
        )
        db.add(db_payment)
        
    db.commit()
    db.refresh(db_payment)
    
    return {
        "order_id": order_id,
        "amount": amount_in_paise,
        "currency": "INR",
        "key_id": settings.RAZORPAY_KEY_ID or "rzp_test_mock_key_id",
        "appointment_id": appointment_id,
        "doctor_name": doctor.user.name if doctor else "Specialist",
        "patient_name": current_user.name,
        "patient_email": current_user.email
    }

@router.post("/verify/{appointment_id}", response_model=PaymentResponse)
def verify_payment_signature_route(
    appointment_id: str,
    payload: PaymentVerify,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Verifies Razorpay payment signature.
    If valid, marks payment as 'success', and marks appointment status as 'confirmed'.
    """
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.patient_id == current_user.id
    ).first()
    
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    payment = db.query(Payment).filter(Payment.appointment_id == appointment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")
        
    # Signature Verification via Service Layer
    signature_valid = verify_signature(
        order_id=payload.razorpay_order_id,
        payment_id=payload.razorpay_payment_id,
        signature=payload.razorpay_signature
    )
            
    if not signature_valid:
        payment.status = "failed"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment signature verification failed"
        )
        
    # Update payment record
    payment.razorpay_payment_id = payload.razorpay_payment_id
    payment.razorpay_signature = payload.razorpay_signature
    payment.status = "success"
    
    # Confirm the appointment
    appointment.payment_status = "completed"
    appointment.status = "confirmed"
    
    db.commit()
    db.refresh(payment)
    db.refresh(appointment)
    
    return payment
