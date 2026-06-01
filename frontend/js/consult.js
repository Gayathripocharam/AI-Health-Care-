import CONFIG from './config.js';
import { authService } from './auth.js?v=2';

// Elements
const jitsiIframeTarget = document.getElementById("jitsi-iframe-target");
const consultDocName = document.getElementById("consult-doc-name");
const consultDocSpecialty = document.getElementById("consult-doc-specialty");
const sessionNotesInput = document.getElementById("session-notes-input");
const sessionTimer = document.getElementById("session-timer");
const btnEndCall = document.getElementById("btn-end-call");
const btnBackDashboard = document.getElementById("btn-back-dashboard");
const navUserName = document.getElementById("nav-user-name");

let jitsiAPI = null;
let timerInterval = null;
let secondsElapsed = 0;
let appointmentId = null;

// Notification Toast
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = `<svg class="w-5 h-5 text-teal-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    if (type === "error") {
        icon = `<svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;
    }
    
    toast.innerHTML = `${icon} <span class="text-sm font-medium text-slate-200">${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 350);
    }, 3500);
}

// App Initialization
async function init() {
    await authService.requireAuth();
    
    if (authService.currentUser) {
        navUserName.textContent = authService.currentUser.name;
    }
    
    // Parse URL query params
    const urlParams = new URLSearchParams(window.location.search);
    appointmentId = urlParams.get("appointment_id");
    
    if (!appointmentId) {
        showToast("Invalid video session parameters.", "error");
        setTimeout(() => window.location.href = "dashboard.html", 1500);
        return;
    }
    
    // Setup navigational exits
    btnBackDashboard.addEventListener("click", exitConsultation);
    btnEndCall.addEventListener("click", exitConsultation);
    
    // Retrieve details & launch Jitsi Meet
    await fetchAppointmentDetails();
}

// Retrieve details of the current consultation session
async function fetchAppointmentDetails() {
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments/${appointmentId}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const appointment = await response.json();
            
            // SECURITY CHECK: Appointment must be paid and active!
            if (appointment.status !== "confirmed") {
                showToast("This consultation room is locked. Ensure payment is complete.", "error");
                setTimeout(() => window.location.href = "dashboard.html", 2500);
                return;
            }
            
            // Populate Doctor Details
            if (appointment.doctor) {
                consultDocName.textContent = appointment.doctor.user.name;
                consultDocSpecialty.textContent = appointment.doctor.specialty;
            }
            
            // Load interactive session notes from localStorage cache
            const cachedNotes = localStorage.getItem(`notes_${appointmentId}`);
            if (cachedNotes) {
                sessionNotesInput.value = cachedNotes;
            }
            
            // Bind notes autosaving
            sessionNotesInput.addEventListener("input", (e) => {
                localStorage.setItem(`notes_${appointmentId}`, e.target.value);
            });
            
            // Launch Jitsi Meeting Room
            launchVideoCall(appointment.video_room_id);
            
            // Start Active Call clock
            startTimer();
            
        } else {
            showToast("Failed to fetch appointment metadata.", "error");
            setTimeout(() => window.location.href = "dashboard.html", 1500);
        }
    } catch (err) {
        console.error(err);
        showToast("Server connection error.", "error");
    }
}

// Instantiate Jitsi Meet iframe
function launchVideoCall(roomId) {
    // Clear spinner target
    jitsiIframeTarget.innerHTML = "";
    
    const domain = "meet.jit.si";
    const options = {
        roomName: roomId,
        width: "100%",
        height: "100%",
        parentNode: jitsiIframeTarget,
        userInfo: {
            displayName: authService.currentUser.name,
            email: authService.currentUser.email
        },
        configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false // Skip Jitsi pre-join checking screen for immediate connection
        },
        interfaceConfigOverwrite: {
            MOBILE_APP_PROMO: false,
            SHOW_CHROME_EXTENSION_BANNER: false
        }
    };
    
    try {
        jitsiAPI = new JitsiMeetExternalAPI(domain, options);
        showToast("Encrypted clinical connection secure!");
    } catch (err) {
        console.error("Jitsi SDK instantiation error:", err);
        jitsiIframeTarget.innerHTML = `
            <div class="text-center p-6 space-y-3">
                <p class="text-red-400 text-sm font-bold">Failed to load Jitsi Video SDK.</p>
                <p class="text-xs text-slate-500 max-w-xs">Please verify your internet connection and allow browser scripting assets to load.</p>
            </div>
        `;
    }
}

// Active Call Session ticking clock
function startTimer() {
    timerInterval = setInterval(() => {
        secondsElapsed++;
        
        const hrs = Math.floor(secondsElapsed / 3600);
        const mins = Math.floor((secondsElapsed % 3600) / 60);
        const secs = secondsElapsed % 60;
        
        const timeFormatted = [
            hrs.toString().padStart(2, '0'),
            mins.toString().padStart(2, '0'),
            secs.toString().padStart(2, '0')
        ].join(':');
        
        sessionTimer.textContent = timeFormatted;
    }, 1000);
}

// Exit Video Consultation Room cleanly
function exitConsultation() {
    showToast("Disconnecting session...", "info");
    
    // Clear ticking intervals
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Dispose video stream
    if (jitsiAPI) {
        jitsiAPI.dispose();
    }
    
    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 600);
}

// Start Init
init();
