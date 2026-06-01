from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import razorpay
import hmac
import hashlib

from backend.config import settings
from backend.database import get_db
from backend.models import Appointment, Payment, User
from backend.schemas import PaymentVerify, PaymentResponse
from backend.routes.auth import get_current_user

router = APIRouter(prefix="/payments", tags=["Payments"])

# Initialize Razorpay Client
razorpay_client = None
razorpay_enabled = False

if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
    try:
        razorpay_client = razorpay.Client(
            auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
        )
        razorpay_enabled = True
        print("Razorpay client successfully initialized.")
    except Exception as e:
        print(f"Error initializing Razorpay Client: {e}. Running in Mock Payment Mode.")
else:
    print("Razorpay API credentials not set. Running in Mock Payment Mode.")

@router.post("/order/{appointment_id}")
def create_payment_order(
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
    amount_in_paise = int(amount_in_rupees * 100) # Razorpay accepts amount in paise (1 INR = 100 Paise)
    
    order_id = ""
    
    if razorpay_enabled:
        try:
            # Create Razorpay Order
            razorpay_order = razorpay_client.order.create({
                "amount": amount_in_paise,
                "currency": "INR",
                "receipt": appointment_id,
                "payment_capture": 1 # Auto capture payment
            })
            order_id = razorpay_order.get("id")
        except Exception as e:
            print(f"Razorpay Order creation error: {e}. Falling back to mock order.")
            order_id = f"order_mock_{uuid.uuid4().hex[:12]}"
    else:
        # Mock payment Order
        import uuid
        order_id = f"order_mock_{uuid.uuid4().hex[:12]}"
        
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
def verify_payment_signature(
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
        
    # Signature Verification
    signature_valid = False
    
    # Check if this is a dev mock order
    if payload.razorpay_order_id.startswith("order_mock_"):
        if payload.razorpay_signature.startswith("sig_mock_"):
            signature_valid = True
    elif razorpay_enabled:
        try:
            # Verify using SDK
            params_dict = {
                "razorpay_order_id": payload.razorpay_order_id,
                "razorpay_payment_id": payload.razorpay_payment_id,
                "razorpay_signature": payload.razorpay_signature
            }
            razorpay_client.utility.verify_payment_signature(params_dict)
            signature_valid = True
        except Exception as e:
            print(f"Razorpay Signature verification failed: {e}")
            signature_valid = False
    else:
        # If Razorpay client is disabled but received a non-mock ID (fallback verification)
        # We try manual HMAC verification if keys are present, else deny
        if settings.RAZORPAY_KEY_SECRET:
            try:
                msg = f"{payload.razorpay_order_id}|{payload.razorpay_payment_id}".encode("utf-8")
                secret = settings.RAZORPAY_KEY_SECRET.encode("utf-8")
                generated_signature = hmac.new(secret, msg, hashlib.sha256).hexdigest()
                signature_valid = hmac.compare_digest(generated_signature, payload.razorpay_signature)
            except Exception:
                signature_valid = False
        else:
            signature_valid = False
            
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
