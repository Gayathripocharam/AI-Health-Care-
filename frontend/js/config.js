// Application Global Configuration Config
const CONFIG = {
    // API Endpoint URL (Self-healing: uses FastAPI origin if served together, or falls back to port 8080)
    API_BASE_URL: window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost" 
        ? "http://127.0.0.1:8081"
        : "https://ai-healthcare-backend.onrender.com",
    
    // Paste your Firebase Config object here.
    // To obtain this config: Go to Firebase Console -> Project Settings -> Web App
    FIREBASE_CONFIG: {
        apiKey: "YOUR_FIREBASE_API_KEY",
        authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",
        projectId: "YOUR_FIREBASE_PROJECT_ID",
        storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET",
        messagingSenderId: "YOUR_FIREBASE_MESSAGING_SENDER_ID",
        appId: "YOUR_FIREBASE_APP_ID"
    },
    
    // Smart Auth detection helper
    isMockAuthEnabled() {
        return (
            !this.FIREBASE_CONFIG.apiKey || 
            this.FIREBASE_CONFIG.apiKey.startsWith("YOUR_FIREBASE")
        );
    }
};

export default CONFIG;
