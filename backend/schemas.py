from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- USER SCHEMAS ---
class UserBase(BaseModel):
    email: str
    name: str
    role: str = "patient"

class UserCreate(UserBase):
    id: str # Firebase UID

class UserResponse(UserBase):
    id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# --- HOSPITAL SCHEMAS ---
class HospitalResponse(BaseModel):
    id: int
    name: str
    location: str
    rating: float
    
    class Config:
        from_attributes = True

# --- DOCTOR SCHEMAS ---
class DoctorBase(BaseModel):
    specialty: str
    experience_years: int
    bio: Optional[str] = None
    fees: float
    rating: float = 5.0
    image_url: Optional[str] = None
    availability: Optional[Dict[str, List[str]]] = None # Weekly availability e.g. {"Monday": ["09:00", "10:00"]}

class DoctorCreate(DoctorBase):
    user_id: str

class DoctorResponse(DoctorBase):
    id: int
    user_id: str
    hospital_id: Optional[int] = None
    user: UserResponse
    hospital: Optional[HospitalResponse] = None
    
    class Config:
        from_attributes = True

# --- APPOINTMENT SCHEMAS ---
class AppointmentBase(BaseModel):
    doctor_id: int
    date: str # e.g. "2026-05-30"
    slot: str # e.g. "10:00 - 10:30"

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentResponse(AppointmentBase):
    id: str
    patient_id: str
    status: str
    payment_status: str
    video_room_id: str
    created_at: datetime
    doctor: Optional[DoctorResponse] = None
    
    class Config:
        from_attributes = True

# --- PAYMENT SCHEMAS ---
class PaymentCreate(BaseModel):
    appointment_id: str

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class PaymentResponse(BaseModel):
    id: str
    appointment_id: str
    razorpay_order_id: str
    amount: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# --- AI CHAT SCHEMAS ---
class AIChatRequest(BaseModel):
    message: str

class AIChatResponse(BaseModel):
    id: str
    patient_id: str
    message: str
    response: str
    timestamp: datetime
    
    class Config:
        from_attributes = True

# --- PRESCRIPTION SCHEMAS ---
class PrescriptionBase(BaseModel):
    medicines: List[Dict[str, Any]]
    notes: Optional[str] = None

class PrescriptionCreate(PrescriptionBase):
    pass

class PrescriptionResponse(PrescriptionBase):
    id: str
    appointment_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# --- REVIEW SCHEMAS ---
class ReviewCreate(BaseModel):
    appointment_id: str
    rating: float
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    id: str
    patient_id: str
    doctor_id: int
    appointment_id: Optional[str] = None
    rating: float
    comment: Optional[str] = None
    created_at: datetime
    patient: UserResponse
    
    class Config:
        from_attributes = True
