def get_mock_ai_response(user_message: str) -> dict:
    msg = user_message.lower()
    
    if any(x in msg for x in ["chest pain", "heart attack", "breathing", "shortness of breath"]):
        return {
            "condition": "Severe Emergency / Possible Cardiac or Respiratory Distress",
            "severity": "Critical",
            "specialist": "Emergency Physician",
            "advice": "Please contact emergency medical services immediately or go to the nearest emergency room. Do not wait."
        }
    elif any(x in msg for x in ["skin", "rash", "acne", "spot", "itching"]):
        return {
            "condition": "Contact Dermatitis / Eczema",
            "severity": "Low",
            "specialist": "Dermatologist",
            "advice": "Avoid scratching the affected area. Apply a cool, damp compress. Use gentle, fragrance-free moisturizers."
        }
    elif any(x in msg for x in ["headache", "migraine", "dizzy", "dizziness"]):
        return {
            "condition": "Tension Headache or Migraine",
            "severity": "Moderate",
            "specialist": "Neurologist",
            "advice": "Rest in a dark, quiet room. Rehydrate and apply a cold pack to your forehead."
        }
    elif "fever" in msg and "cough" in msg:
        return {
            "condition": "Possible viral infection",
            "severity": "Moderate",
            "specialist": "General Physician",
            "advice": "Stay hydrated, monitor symptoms, and consider fever-reducing medication if needed."
        }
    else:
        return {
            "condition": "General Health Concern",
            "severity": "Low",
            "specialist": "General Physician",
            "advice": "Keep a detailed log of your symptoms. Stay hydrated and ensure you are getting adequate rest."
        }
