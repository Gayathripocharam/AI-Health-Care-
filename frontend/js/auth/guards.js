import { isDoctor, isPatient } from './roles.js';

export async function requireAuth(authService) {
    await authService.initPromise;
    if (!authService.currentUser) {
        window.location.href = "auth.html";
        return false;
    }
    
    // Role-based routing
    const path = window.location.pathname;
    const pageName = path.split('/').pop();
    
    if (isDoctor(authService.currentUser) && pageName === "dashboard.html") {
        window.location.href = "doctor-dashboard.html";
        return false;
    }
    
    if (isPatient(authService.currentUser) && pageName === "doctor-dashboard.html") {
        window.location.href = "dashboard.html";
        return false;
    }
    
    return true;
}

export async function requireGuest(authService) {
    await authService.initPromise;
    if (authService.currentUser) {
        if (isDoctor(authService.currentUser)) {
            window.location.href = "doctor-dashboard.html";
        } else {
            window.location.href = "dashboard.html";
        }
        return false;
    }
    return true;
}
