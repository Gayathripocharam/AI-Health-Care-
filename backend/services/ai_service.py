import google.generativeai as genai
from backend.config import settings

# Configure Gemini API if not in Mock Mode
gemini_enabled = False

if not settings.USE_MOCK_AI:
    if settings.GEMINI_API_KEY:
        try:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            gemini_enabled = True
            print("Gemini API successfully configured.")
        except Exception as e:
            print(f"Error configuring Gemini API: {e}. Falling back to Mock AI Mode.")
            settings.USE_MOCK_AI = True
    else:
        print("Gemini API Key not set. Falling back to Mock AI Mode.")
        settings.USE_MOCK_AI = True
else:
    print("Running in Dev Mock AI Mode based on settings.")

SYSTEM_INSTRUCTION = (
    "You are Antigravity-Health-AI, a premium, empathetic, and professional AI Medical Assistant.\n"
    "Your goal is to help users screen their health symptoms and provide supportive medical insights.\n\n"
    "CRITICAL SAFETY PROTOCOLS:\n"
    "1. Clearly state that you are an AI assistant and NOT a medical doctor. Your insights are educational and NOT a formal diagnosis.\n"
    "2. If the user mentions extreme red-flag warning signs (e.g., severe chest pain, extreme shortness of breath, sudden numbness, slurred speech, or deep wounds), you must strongly and immediately instruct them to contact emergency services (like 911 or local emergency lines) and seek urgent in-person care.\n"
    "3. Based on the user's details, analyze their symptoms, outline common possibilities, explain lifestyle or wellness tips, and explicitly recommend the medical specialist they should book (e.g., Dermatologist, Cardiologist, Pediatrician, Neurologist, or General Physician).\n"
    "4. Format your response beautifully using markdown lists, headings, and bold text for clarity and premium presentation.\n"
)

def get_mock_ai_response(user_message: str) -> str:
    msg = user_message.lower()
    
    if any(x in msg for x in ["chest pain", "heart attack", "breathing", "shortness of breath"]):
        return (
            "### 🚨 EMERGENCY ADVISORY 🚨\n\n"
            "**Please read this carefully:** You mentioned symptoms that could indicate a severe medical emergency. "
            "If you are experiencing acute chest discomfort, pressure, or shortness of breath, **please contact emergency medical services immediately or go to the nearest emergency room.** Do not wait.\n\n"
            "**What to do now:**\n"
            "* Stop any physical exertion.\n"
            "* Keep sitting upright and ensure fresh air.\n"
            "* Notify someone nearby of your symptoms.\n\n"
            "**Recommended Specialist:** Emergency Physician or **Cardiologist**."
        )
    elif any(x in msg for x in ["skin", "rash", "acne", "spot", "itching"]):
        return (
            "### 🩺 Skin Assessment & Analysis\n\n"
            "Based on the description of skin rash/itching, here is some general supportive advice:\n\n"
            "**Possible Causes:**\n"
            "* Contact Dermatitis (allergic reaction to soaps, cosmetics, or materials)\n"
            "* Eczema or Hives (often triggered by stress, allergens, or temperature changes)\n"
            "* Heat rash or light irritation\n\n"
            "**Self-Care & Relief Tips:**\n"
            "* Avoid scratching the affected area to prevent secondary bacterial infections.\n"
            "* Apply a cool, damp compress to soothe the itching.\n"
            "* Use gentle, fragrance-free moisturizers.\n\n"
            "**Recommended Specialist:** **Dermatologist**. You can book a consultation with our dermatologists to review it via private video consultation."
        )
    elif any(x in msg for x in ["headache", "migraine", "dizzy", "dizziness"]):
        return (
            "### 🧠 Headache / Migraine Support\n\n"
            "Headaches can stem from multiple factors. Here is some educational guidance:\n\n"
            "**Possible Contributors:**\n"
            "* Tension headaches (caused by stress, muscle strain in neck/shoulders, or poor posture)\n"
            "* Dehydration or skipping meals\n"
            "* Migraine episodes (often accompanied by light sensitivity, nausea, or localized throbbing)\n\n"
            "**Symptomatic Management:**\n"
            "* Rest in a dark, quiet, well-ventilated room.\n"
            "* Rehydrate with water or electrolyte solutions.\n"
            "* Apply a cold pack to your forehead or the back of your neck.\n\n"
            "**Recommended Specialist:** **Neurologist** (for recurrent or severe migraines) or **General Physician**."
        )
    else:
        return (
            "### 🩺 Antigravity-Health-AI Consultation\n\n"
            "Thank you for sharing your concerns. I am here to help guide you regarding your health symptoms.\n\n"
            "**General Health Recommendations:**\n"
            "* Keep a detailed log of your symptoms: note when they started, what makes them better or worse, and their intensity.\n"
            "* Stay hydrated and ensure you are getting adequate rest.\n"
            "* *Note: As an AI assistant, I provide educational insights. If your symptoms persist or cause discomfort, consulting a qualified physician is highly recommended.*\n\n"
            "**Recommended Action:** Consult a **General Physician** for a standard check-up. They can refer you to a specialist if targeted diagnostic testing is required."
        )

def get_chat_response(history_records, user_message: str) -> str:
    """
    Generates a response via Gemini or Mock mode.
    `history_records` is a list of AIChat SQLAlchemy objects.
    """
    if settings.USE_MOCK_AI or not gemini_enabled:
        return get_mock_ai_response(user_message)
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-1.5-flash",
            system_instruction=SYSTEM_INSTRUCTION
        )
        
        contents = []
        for chat in reversed(history_records):
            contents.append({"role": "user", "parts": [chat.message]})
            contents.append({"role": "model", "parts": [chat.response]})
            
        contents.append({"role": "user", "parts": [user_message]})
        
        response = model.generate_content(contents)
        return response.text
    except Exception as e:
        print(f"Gemini generation error: {e}. Falling back to mock system.")
        return get_mock_ai_response(user_message)
