import os
import firebase_admin
from firebase_admin import credentials
from backend.config import settings

firebase_initialized = False

def initialize_firebase():
    global firebase_initialized
    if not settings.USE_MOCK_AUTH:
        firebase_credentials_path = settings.FIREBASE_CREDENTIALS_PATH
        if firebase_credentials_path and os.path.exists(firebase_credentials_path):
            try:
                # To prevent re-initialization error if reloaded
                if not firebase_admin._apps:
                    cred = credentials.Certificate(firebase_credentials_path)
                    firebase_admin.initialize_app(cred)
                firebase_initialized = True
                print("Firebase Admin SDK successfully initialized.")
            except Exception as e:
                print(f"Error initializing Firebase Admin: {e}. Falling back to Mock Auth Mode.")
                settings.USE_MOCK_AUTH = True
        else:
            print(f"Firebase credentials not found at '{firebase_credentials_path}'. Falling back to Mock Auth Mode.")
            settings.USE_MOCK_AUTH = True
    else:
        print("Running in Dev Mock Auth Mode based on settings.")

# Initialize on import
initialize_firebase()
