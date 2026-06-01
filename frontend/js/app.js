import { authService } from './auth.js';

// Global shared helper routines
export async function initializeGlobalLayout(currentPageName = "") {
    // 1. Sync & verify current session
    await authService.initPromise;
    
    const user = authService.currentUser;
    const navUserName = document.getElementById("nav-user-name");
    const btnLogout = document.getElementById("btn-logout");
    
    // Set user metadata on nav header if elements exist
    if (navUserName && user) {
        navUserName.textContent = user.name;
    }
    
    // Wire up logouts
    if (btnLogout) {
        btnLogout.addEventListener("click", async () => {
            await authService.logOut();
            window.location.href = "auth.html";
        });
    }
    
    // 2. Highlight Active Nav Navigation link
    const navLinks = document.querySelectorAll("nav a");
    navLinks.forEach(link => {
        const text = link.textContent.trim().toLowerCase();
        if (currentPageName && text.includes(currentPageName.toLowerCase())) {
            link.className = "text-sm text-teal-400 font-semibold border-b-2 border-teal-400 pb-1";
        } else if (link.getAttribute("href") !== "#") {
            link.className = "text-sm text-slate-300 hover:text-teal-400 font-medium transition duration-200";
        }
    });
}

// Global shared Toast notification engine
export function triggerToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = `<svg class="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    if (type === "error") {
        icon = `<svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    } else if (type === "info") {
        icon = `<svg class="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    }
    
    toast.innerHTML = `${icon} <span class="text-sm font-medium text-slate-200">${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 350);
    }, 3500);
}
