import CONFIG from '../config.js?v=4';

export class FirebaseManager {
    constructor() {
        this.app = null;
        this.auth = null;
        this.isMock = CONFIG.isMockAuthEnabled();
        this.initPromise = this.initialize();
    }

    async initialize() {
        if (this.isMock) {
            console.log("🔒 Running in DEVELOPMENT MOCK AUTH MODE. Firebase credentials not loaded.");
            return;
        }

        try {
            console.log("🔥 Initializing Firebase Production Auth...");
            const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
            const { getAuth } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
            
            this.app = initializeApp(CONFIG.FIREBASE_CONFIG);
            this.auth = getAuth(this.app);
        } catch (error) {
            console.error("Firebase SDK failed to load. Falling back to Mock Auth.", error);
            this.isMock = true;
        }
    }
}

export const firebaseManager = new FirebaseManager();
