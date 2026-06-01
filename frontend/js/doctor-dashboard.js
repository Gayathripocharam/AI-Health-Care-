import CONFIG from './config.js';
import { authService } from './auth/authService.js';

// Elements
const dashUserName = document.getElementById("dash-user-name");
const navUserName = document.getElementById("nav-user-name");
const btnLogout = document.getElementById("btn-logout");
const statTotalBookings = document.getElementById("stat-total-bookings");
const statPendingPrescriptions = document.getElementById("stat-pending-prescriptions");
const appointmentsContainer = document.getElementById("appointments-container");

// Modal Elements
const prescModal = document.getElementById("prescription-modal");
const btnCloseModal = document.getElementById("modal-close");
const formPrescription = document.getElementById("form-prescription");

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
    if (authService.currentUser.role !== "doctor") {
        window.location.href = "dashboard.html";
        return;
    }
    
    dashUserName.textContent = authService.currentUser.name;
    const navNameEl = document.getElementById("nav-user-name");
    if(navNameEl) navNameEl.textContent = authService.currentUser.name;
    const navRoleEl = document.getElementById("nav-user-role");
    if(navRoleEl) navRoleEl.textContent = authService.currentUser.role;
    const navInitEl = document.getElementById("nav-user-initial");
    if(navInitEl) navInitEl.textContent = authService.currentUser.name.charAt(0).toUpperCase();
    
    btnLogout.addEventListener("click", async () => {
        await authService.logOut();
        window.location.href = "auth.html";
    });
    
    btnCloseModal.addEventListener("click", () => prescModal.classList.add("hidden"));
    
    formPrescription.addEventListener("submit", handlePrescriptionSubmit);
    
    await fetchAppointments();
}

async function fetchAppointments() {
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        
        if (response.ok) {
            const appointments = await response.json();
            renderAppointments(appointments);
        } else {
            showToast("Failed to fetch appointments.", "error");
        }
    } catch (err) {
        showToast("Backend Server is unreachable.", "error");
    }
}

function renderAppointments(list) {
    statTotalBookings.textContent = list.length;
    const pendingPresc = list.filter(a => a.status === "confirmed").length;
    statPendingPrescriptions.textContent = pendingPresc;
    
    if (list.length === 0) {
        appointmentsContainer.innerHTML = `
            <div class="py-12 flex flex-col items-center justify-center text-center border border-dashed border-slate-700/50 rounded-2xl bg-slate-900/30">
                <div class="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-3xl mb-4 glow-teal">
                    🩺
                </div>
                <h4 class="text-white font-bold text-lg mb-1">No Consultations Today</h4>
                <p class="text-slate-400 text-xs max-w-sm mb-6">Your schedule is clear. Make sure your availability settings are up to date so patients can book appointments with you.</p>
                <div class="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300 font-medium flex items-center gap-2">
                    <span>💡</span> Tip: Update your weekly slots in settings
                </div>
            </div>
        `;
        return;
    }
    
    appointmentsContainer.innerHTML = list.map(app => {
        const statusClass = app.status === "confirmed" ? "text-emerald-400" : (app.status === "completed" ? "text-indigo-400" : "text-slate-400");
        
        let actionBtns = "";
        if (app.status === "confirmed") {
            actionBtns = `
                <button class="btn-join px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg transition duration-200" data-id="${app.id}">
                    Join Call
                </button>
                <button class="btn-write-presc px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg transition duration-200" data-id="${app.id}" data-patient="${app.patient_id}">
                    Write Prescription
                </button>
            `;
        }
        
        return `
            <div class="glass-card p-4 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 text-lg font-bold">
                        👤
                    </div>
                    <div class="text-left">
                        <h4 class="font-bold text-white text-xs">Patient ID: ${app.patient_id}</h4>
                        <p class="text-[10px] text-slate-400 mt-0.5"><span class="font-bold text-indigo-400">${app.date}</span> at <span class="font-bold text-indigo-400">${app.slot}</span></p>
                    </div>
                </div>
                <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <span class="text-[9px] font-extrabold uppercase tracking-wide ${statusClass}">
                        ${app.status}
                    </span>
                    ${actionBtns}
                </div>
            </div>
        `;
    }).join("");
    
    document.querySelectorAll(".btn-join").forEach(btn => {
        btn.addEventListener("click", () => {
            window.location.href = `consult.html?appointment_id=${btn.getAttribute("data-id")}`;
        });
    });
    
    document.querySelectorAll(".btn-write-presc").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById("prescription-appointment-id").value = btn.getAttribute("data-id");
            document.getElementById("prescription-patient-name").innerText = "Patient ID: " + btn.getAttribute("data-patient");
            prescModal.classList.remove("hidden");
        });
    });
}

async function handlePrescriptionSubmit(e) {
    e.preventDefault();
    
    const appId = document.getElementById("prescription-appointment-id").value;
    const medName = document.getElementById("presc-med-name").value;
    const medDosage = document.getElementById("presc-med-dosage").value;
    const notes = document.getElementById("presc-notes").value;
    
    const payload = {
        medicines: [
            { name: medName, dosage: medDosage }
        ],
        notes: notes
    };
    
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments/${appId}/prescriptions`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        
        if (response.ok) {
            showToast("Prescription issued successfully!");
            prescModal.classList.add("hidden");
            formPrescription.reset();
            await fetchAppointments();
        } else {
            const err = await response.json();
            showToast(err.detail || "Failed to issue prescription.", "error");
        }
    } catch (err) {
        showToast("Server error.", "error");
    }
}

init();
