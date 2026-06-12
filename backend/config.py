import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'healthcare.db')}")
    
    # Feature Toggles
    USE_MOCK_AUTH: bool = True
    USE_MOCK_AI: bool = True
    USE_MOCK_PAYMENT: bool = True
    JWT_SECRET: str = "super_secret_key"
    
    GEMINI_API_KEY: Optional[str] = None
    FIREBASE_CREDENTIALS_PATH: Optional[str] = "firebase_credentials.json"
    RAZORPAY_KEY_ID: Optional[str] = None
    RAZORPAY_KEY_SECRET: Optional[str] = None
    
    # CORS Origins allowed to connect
    CORS_ORIGINS: list[str] = ["*"]
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
