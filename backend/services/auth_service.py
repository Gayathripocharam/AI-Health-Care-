import os
from fastapi import HTTPException, status
from firebase_admin import auth
from backend.config import settings
from backend.services.firebase_service import firebase_initialized

def verify_token(token: str) -> dict:
    """
    Verifies the Firebase JWT token or Mock Token based on settings.
    """
    if settings.USE_MOCK_AUTH or not firebase_initialized:
        if token.startswith("mock_"):
            uid = "patient_dev"
            role = "patient"
            name = "Mock User"
            
            if "doc_jenkins_uid" in token:
                uid = "doc_jenkins_uid"
                role = "doctor"
                name = "Dr. Sarah Jenkins"
            elif "patient_dev" in token:
                uid = "patient_dev"
                role = "patient"
                name = "John Mock"
            else:
                # Fallback for old simple format if needed
                parts = token.split("_")
                if len(parts) > 1:
                    uid = parts[1]
            
            return {
                "uid": uid,
                "email": f"{uid}@example.com",
                "name": name,
                "role": role,
                "firebase": {"sign_in_provider": "password"}
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid mock token. Tokens in development must start with 'mock_<uid>_<role>_<name>'"
            )
            
    try:
        # Production Firebase Auth Verification
        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Firebase authentication token: {str(e)}"
        )
