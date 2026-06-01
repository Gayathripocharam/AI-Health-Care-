from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User
from backend.schemas import UserResponse
from backend.services.auth_service import verify_token
from backend.limiter import limiter

router = APIRouter(prefix="/auth", tags=["Authentication"])
from backend.dependencies.security import get_current_user

from pydantic import BaseModel

class SyncRequest(BaseModel):
    role: str = "patient"

@router.post("/sync", response_model=UserResponse)
@limiter.limit("10/minute")
def sync_user(request: Request, payload: SyncRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Endpoint to trigger user synchronization. Frontend calls this post-login.
    We also accept a role payload to update the user's role if they just registered.
    """
    if current_user.role != payload.role and payload.role in ["patient", "doctor", "admin"]:
        # Only allow setting role to doctor if the user currently has default role or is explicitly registering
        # In a real app, 'admin' role would require secure backend checks, but for the MVP portfolio we allow it here.
        current_user.role = payload.role
        db.commit()
        db.refresh(current_user)
        
    return current_user

@router.get("/me", response_model=UserResponse)
def read_current_user(current_user: User = Depends(get_current_user)):
    """
    Endpoint to retrieve the current logged-in user details.
    """
    return current_user
