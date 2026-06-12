from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import AIChat, User
from backend.schemas import AIChatRequest, AIChatResponse
from backend.dependencies.security import get_current_user
from backend.services.ai.gemini_service import get_chat_response
from backend.limiter import limiter

router = APIRouter(prefix="/ai", tags=["AI Health Assistant"])

@router.post("/analyze_symptoms", response_model=AIChatResponse)
@limiter.limit("5/minute")
def chat_with_assistant(
    request: Request,
    payload: AIChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Interacts with the AI Assistant.
    Logs conversation to the database and handles fallbacks.
    """
    user_message = payload.message
    
    if not user_message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    # Fetch past conversation history (up to last 10 messages) for contextual conversation
    past_chats = db.query(AIChat).filter(
        AIChat.patient_id == current_user.id
    ).order_by(AIChat.timestamp.desc()).limit(8).all()
    
    import json
    ai_response_dict = get_chat_response(past_chats, user_message)
        
    # Save the conversation logs in DB
    chat_log = AIChat(
        patient_id=current_user.id,
        message=user_message,
        response=json.dumps(ai_response_dict)
    )
    db.add(chat_log)
    db.commit()
    db.refresh(chat_log)
    
    return chat_log

@router.get("/history", response_model=list[AIChatResponse])
def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user chat history with the health assistant.
    """
    history = db.query(AIChat).filter(
        AIChat.patient_id == current_user.id
    ).order_by(AIChat.timestamp.asc()).all()
    
    return history
