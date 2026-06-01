import json
from pydantic import BaseModel
from google import genai
from google.genai import types
from backend.config import settings

client = None
if not settings.USE_MOCK_AI and settings.GEMINI_API_KEY:
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        print("Gemini GenAI SDK successfully configured.")
    except Exception as e:
        print(f"Error initializing GenAI Client: {e}")

class AIResponse(BaseModel):
    condition: str
    severity: str
    specialist: str
    advice: str

SYSTEM_INSTRUCTION = """
You are an AI healthcare assistant.

Provide:
1. Possible conditions
2. Severity level ("Low", "Moderate", "High", "Critical")
3. Recommended specialist
4. General precautions

Do NOT provide final medical diagnosis.
Advise emergency care if symptoms are severe.
"""

def get_chat_response(history_records, user_message: str) -> dict:
    if settings.USE_MOCK_AI or not client:
        from .mock_ai_service import get_mock_ai_response
        return get_mock_ai_response(user_message)
        
    try:
        contents = []
        # Reverse history so oldest is first
        for chat in reversed(history_records):
            contents.append(types.Content(role="user", parts=[types.Part.from_text(text=chat.message)]))
            contents.append(types.Content(role="model", parts=[types.Part.from_text(text=chat.response)]))
            
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=user_message)]))
        
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
                response_schema=AIResponse
            )
        )
        
        return json.loads(response.text)
    except Exception as e:
        print(f"Gemini generation error: {e}. Falling back to mock system.")
        from .mock_ai_service import get_mock_ai_response
        return get_mock_ai_response(user_message)
