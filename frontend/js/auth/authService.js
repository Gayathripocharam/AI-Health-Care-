import CONFIG from '../config.js?v=4';
import { firebaseManager } from './firebase.js';
import { requireAuth, requireGuest } from './guards.js';
import { DEFAULT_ROLE } from './roles.js';

class AuthService {
    constructor() {
        this.currentUser = null;
        this.initPromise = this.initialize();
    }

    async initialize() {
        await firebaseManager.initPromise;
        
        if (firebaseManager.isMock) {
            const cachedUser = localStorage.getItem("mock_user");
            if (cachedUser) {
                this.currentUser = JSON.parse(cachedUser);
            }
            return;
        }

        const { onAuthStateChanged } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
        
        return new Promise((resolve) => {
            onAuthStateChanged(firebaseManager.auth, async (user) => {
                if (user) {
                    this.currentUser = {
                        id: user.uid,
                        email: user.email,
                        name: user.displayName || user.email.split("@")[0],
                        role: localStorage.getItem("temp_role") || DEFAULT_ROLE
                    };
                    localStorage.setItem("user", JSON.stringify(this.currentUser));
                } else {
                    this.currentUser = null;
                    localStorage.removeItem("user");
                }
                resolve();
            });
        });
    }

    async getAuthToken() {
        await this.initPromise;
        if (firebaseManager.isMock) {
            if (!this.currentUser) return null;
            const nameKebab = this.currentUser.name.replace(/\s+/g, "-");
            return `mock_${this.currentUser.id}_${this.currentUser.role}_${nameKebab}`;
        }
        
        if (!firebaseManager.auth || !firebaseManager.auth.currentUser) {
            return null;
        }
        return await firebaseManager.auth.currentUser.getIdToken();
    }

    async signUp(name, email, password, role = DEFAULT_ROLE) {
        await this.initPromise;
        if (firebaseManager.isMock) {
            const uid = role === "doctor" ? "doc_jenkins_uid" : "patient_dev";
            this.currentUser = { id: uid, email, name, role };
            localStorage.setItem("mock_user", JSON.stringify(this.currentUser));
            await this.syncUserWithBackend();
            return this.currentUser;
        }

        localStorage.setItem("temp_role", role);
        const { createUserWithEmailAndPassword, updateProfile } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
        const userCredential = await createUserWithEmailAndPassword(firebaseManager.auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        
        this.currentUser = {
            id: userCredential.user.uid,
            email: userCredential.user.email,
            name: name,
            role: role
        };
        
        localStorage.setItem("user", JSON.stringify(this.currentUser));
        localStorage.removeItem("temp_role");
        await this.syncUserWithBackend();
        return this.currentUser;
    }

    async logIn(email, password) {
        await this.initPromise;
        if (firebaseManager.isMock) {
            let uid = "patient_dev";
            if (email.startsWith("doc_")) {
                uid = "doc_jenkins_uid";
                this.currentUser = { id: uid, email, name: "Dr. Sarah Jenkins", role: "doctor" };
            } else {
                this.currentUser = { id: uid, email, name: email.split("@")[0], role: "patient" };
            }
            localStorage.setItem("mock_user", JSON.stringify(this.currentUser));
            await this.syncUserWithBackend();
            return this.currentUser;
        }

        const { signInWithEmailAndPassword } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
        const userCredential = await signInWithEmailAndPassword(firebaseManager.auth, email, password);
        
        this.currentUser = {
            id: userCredential.user.uid,
            email: userCredential.user.email,
            name: userCredential.user.displayName || userCredential.user.email.split("@")[0],
            role: "patient"
        };
        
        localStorage.setItem("user", JSON.stringify(this.currentUser));
        await this.syncUserWithBackend();
        return this.currentUser;
    }

    async loginWithGoogle(role = DEFAULT_ROLE) {
        await this.initPromise;
        if (firebaseManager.isMock) {
            const uid = role === "doctor" ? "doc_jenkins_uid" : "patient_dev";
            this.currentUser = { id: uid, email: "mock.google@example.com", name: "Mock Google User", role: role };
            localStorage.setItem("mock_user", JSON.stringify(this.currentUser));
            await this.syncUserWithBackend();
            return this.currentUser;
        }

        localStorage.setItem("temp_role", role);
        const { GoogleAuthProvider, signInWithPopup } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(firebaseManager.auth, provider);
        
        this.currentUser = {
            id: userCredential.user.uid,
            email: userCredential.user.email,
            name: userCredential.user.displayName || userCredential.user.email.split("@")[0],
            role: role
        };
        
        localStorage.setItem("user", JSON.stringify(this.currentUser));
        localStorage.removeItem("temp_role");
        await this.syncUserWithBackend();
        return this.currentUser;
    }

    async logOut() {
        await this.initPromise;
        if (firebaseManager.isMock) {
            this.currentUser = null;
            localStorage.removeItem("mock_user");
            return;
        }
        
        const { signOut } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
        await signOut(firebaseManager.auth);
        this.currentUser = null;
        localStorage.removeItem("user");
    }

    async syncUserWithBackend() {
        const token = await this.getAuthToken();
        if (!token) return;
        
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/sync`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ role: this.currentUser?.role || "patient" })
            });
            if (response.ok) {
                const updatedUser = await response.json();
                this.currentUser.role = updatedUser.role; // sync role back in case it changed
                localStorage.setItem(firebaseManager.isMock ? "mock_user" : "user", JSON.stringify(this.currentUser));
                console.log("User sync with backend succeeded:", updatedUser);
            }
        } catch (error) {
            console.error("Could not sync user with backend:", error);
        }
    }

    requireAuth() {
        return requireAuth(this);
    }
    
    requireGuest() {
        return requireGuest(this);
    }
}

export const authService = new AuthService();
