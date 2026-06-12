from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
import os
import uuid
import shutil

from backend.database import get_db
from backend.dependencies.security import get_current_user
from backend.models import MedicalRecord, User

router = APIRouter(prefix="/records", tags=["Medical Records"])

UPLOAD_DIR = "uploads"

# Ensure upload directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_record(
    record_type: str = Form(...),
    title: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload a medical record file (PDF/Image) to local storage.
    """
    # Restrict to patients only for this endpoint
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can upload records.")
        
    allowed_types = ["prescription", "blood_report", "xray", "scan", "consultation"]
    if record_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid record_type.")
        
    file_extension = os.path.splitext(file.filename)[1]
    safe_filename = f"{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
        
    record = MedicalRecord(
        patient_id=current_user.id,
        record_type=record_type,
        title=title,
        file_url=f"/uploads/{safe_filename}"
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    
    return {"message": "Record uploaded successfully", "id": record.id, "file_url": record.file_url}

@router.get("")
def get_medical_records(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Get all medical records for the authenticated patient.
    """
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can view records here.")
        
    records = db.query(MedicalRecord).filter(MedicalRecord.patient_id == current_user.id).order_by(MedicalRecord.created_at.desc()).all()
    
    # Return as dicts instead of relying on Pydantic schemas for simplicity here
    return [
        {
            "id": r.id,
            "record_type": r.record_type,
            "title": r.title,
            "file_url": r.file_url,
            "created_at": r.created_at.isoformat()
        } for r in records
    ]
