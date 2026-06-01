import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, JSON, UniqueConstraint
from sqlalchemy.orm import relationship
from backend.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(128), primary_key=True, index=True) # Firebase UID
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    role = Column(String(50), default="patient") # 'patient' or 'doctor'
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    appointments_as_patient = relationship("Appointment", back_populates="patient", foreign_keys="[Appointment.patient_id]")
    doctor_profile = relationship("Doctor", back_populates="user", uselist=False)
    chat_logs = relationship("AIChat", back_populates="patient")

class Doctor(Base):
    __tablename__ = "doctors"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(128), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    specialty = Column(String(255), index=True, nullable=False)
    experience_years = Column(Integer, default=0)
    bio = Column(Text, nullable=True)
    fees = Column(Float, default=0.0)
    rating = Column(Float, default=5.0)
    image_url = Column(String(512), nullable=True)
    
    # JSON list/dict representing weekly availability schedule
    # e.g., {"Monday": ["09:00", "10:00", "14:00"], "Wednesday": ["11:00", "15:00"]}
    availability = Column(JSON, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="doctor_profile")
    appointments_as_doctor = relationship("Appointment", back_populates="doctor", foreign_keys="[Appointment.doctor_id]")

class Appointment(Base):
    __tablename__ = "appointments"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_id = Column(String(128), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id", ondelete="CASCADE"), nullable=False)
    date = Column(String(50), index=True, nullable=False) # e.g. "2026-05-30"
    slot = Column(String(50), nullable=False) # e.g. "10:00 - 10:30"
    status = Column(String(50), default="pending") # pending, confirmed, cancelled, completed
    payment_status = Column(String(50), default="pending") # pending, completed, refunded
    video_room_id = Column(String(128), unique=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        UniqueConstraint("doctor_id", "date", "slot", name="uix_doctor_appointment"),
    )
    
    # Relationships
    patient = relationship("User", back_populates="appointments_as_patient", foreign_keys=[patient_id])
    doctor = relationship("Doctor", back_populates="appointments_as_doctor", foreign_keys=[doctor_id])
    payment = relationship("Payment", back_populates="appointment", uselist=False)
    prescription = relationship("Prescription", back_populates="appointment", uselist=False)

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="CASCADE"), unique=True, nullable=False)
    razorpay_order_id = Column(String(255), nullable=True)
    razorpay_payment_id = Column(String(255), nullable=True)
    razorpay_signature = Column(String(255), nullable=True)
    amount = Column(Float, nullable=False)
    status = Column(String(50), index=True, default="pending") # pending, success, failed
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    appointment = relationship("Appointment", back_populates="payment")

class AIChat(Base):
    __tablename__ = "ai_chats"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_id = Column(String(128), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    patient = relationship("User", back_populates="chat_logs")

class Prescription(Base):
    __tablename__ = "prescriptions"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    appointment_id = Column(String(36), ForeignKey("appointments.id", ondelete="CASCADE"), unique=True, nullable=False)
    medicines = Column(JSON, nullable=False) # e.g. [{"name": "Paracetamol", "dosage": "500mg"}]
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    appointment = relationship("Appointment", back_populates="prescription")

