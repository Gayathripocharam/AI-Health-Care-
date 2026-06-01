from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import User
from backend.services.auth_service import verify_token

security = HTTPBearer()

def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    Verifies the JWT token from the Authorization header using the auth_service.
    """
    token = credentials.credentials
    return verify_token(token)

def get_current_user(token_claims: dict = Depends(verify_jwt), db: Session = Depends(get_db)) -> User:
    """
    Dependency to get or sync the currently logged-in user to the DB.
    """
    uid = token_claims.get("uid")
    email = token_claims.get("email")
    name = token_claims.get("name", email.split("@")[0] if email else "User")
    role = token_claims.get("role", "patient")
    
    # Sync with local database
    db_user = db.query(User).filter(User.id == uid).first()
    if not db_user:
        db_user = User(
            id=uid,
            email=email,
            name=name,
            role=role
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
    else:
        # Update name or email if it changed
        updated = False
        if db_user.name != name:
            db_user.name = name
            updated = True
        if db_user.email != email:
            db_user.email = email
            updated = True
        if updated:
            db.commit()
            db.refresh(db_user)
            
    return db_user

def get_current_patient(current_user: User = Depends(get_current_user)) -> User:
    """
    RBAC Dependency: Requires the user to be a patient.
    """
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Patient role required."
        )
    return current_user

def get_current_doctor(current_user: User = Depends(get_current_user)) -> User:
    """
    RBAC Dependency: Requires the user to be a doctor.
    """
    if current_user.role != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Doctor privileges required."
        )
    return current_user

def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    """
    RBAC Dependency: Requires the user to be an admin.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Administrator privileges required."
        )
    return current_user
