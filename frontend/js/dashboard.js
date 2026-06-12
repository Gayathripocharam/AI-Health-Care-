import CONFIG from './config.js?v=4';
import { authService } from './auth/authService.js';

// Elements
const dashUserName = document.getElementById("dash-user-name");
const navUserName = document.getElementById("nav-user-name");
const btnLogout = document.getElementById("btn-logout");

// Stats Elements
const statTotalBookings = document.getElementById("stat-total-bookings");
const statActiveRooms = document.getElementById("stat-active-rooms");
const statPayments = document.getElementById("stat-payments");

// Containers
const upcomingContainer = document.getElementById("upcoming-appointments-container");
const pastContainer = document.getElementById("past-appointments-container");
const aiHistoryContainer = document.getElementById("ai-history-container");

// Prescription Modal
const viewPrescModal = document.getElementById("view-prescription-modal");
const viewPrescContent = document.getElementById("prescription-content");
const viewModalClose = document.getElementById("view-modal-close");

if(viewModalClose) {
    viewModalClose.addEventListener("click", () => viewPrescModal.classList.add("hidden"));
}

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
        dashUserName.textContent = authService.currentUser.name;
        const navNameEl = document.getElementById("nav-user-name");
        if(navNameEl) navNameEl.textContent = authService.currentUser.name;
        const navRoleEl = document.getElementById("nav-user-role");
        if(navRoleEl) navRoleEl.textContent = authService.currentUser.role;
        const navInitEl = document.getElementById("nav-user-initial");
        if(navInitEl) navInitEl.textContent = authService.currentUser.name.charAt(0).toUpperCase();
    }
    
    btnLogout.addEventListener("click", async () => {
        await authService.logOut();
        window.location.href = "auth.html";
    });
    
    // Fetch dashboard components
    await Promise.all([
        fetchDashboardAppointments(),
        fetchDashboardAIHistory(),
        fetchMedicalRecords()
    ]);
}

let globalAppointments = [];

// Fetch Appointments
async function fetchDashboardAppointments() {
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const appointments = await response.json();
            globalAppointments = appointments;
            renderAppointments(appointments);
        } else {
            showToast("Failed to fetch appointment entries.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Backend error: " + err.message, "error");
    }
}

// Render Appointments Lists
function renderAppointments(list) {
    // 1. Filter lists
    const upcoming = list.filter(a => a.status !== "completed" && a.status !== "cancelled");
    const past = list.filter(a => a.status === "completed" || a.status === "cancelled");
    
    // 2. Render statistics metrics
    statTotalBookings.textContent = list.length;
    statActiveRooms.textContent = upcoming.filter(a => a.status === "confirmed").length;
    statPayments.textContent = list.filter(a => a.payment_status === "completed").length;
    
    // 3. Render Upcoming list
    if (upcoming.length === 0) {
        upcomingContainer.innerHTML = `
            <div class="py-12 flex flex-col items-center justify-center text-center border border-dashed border-slate-700/50 rounded-2xl bg-slate-900/30">
                <div class="w-16 h-16 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-400 text-3xl mb-4 glow-teal">
                    🩺
                </div>
                <h4 class="text-white font-bold text-lg mb-1">No Active Consultations</h4>
                <p class="text-slate-400 text-xs max-w-xs mb-6">You don't have any upcoming appointments. Get started by booking a specialist.</p>
                <button onclick="window.location.href='book.html'" class="px-5 py-2.5 bg-gradient-teal-indigo text-white font-bold text-xs rounded-xl hover:shadow-lg hover:shadow-teal-500/20 transition duration-200 transform hover:scale-[1.03] active:scale-95 glow-hover-teal">
                    Book Your First Appointment
                </button>
            </div>
        `;
    } else {
        upcomingContainer.innerHTML = upcoming.map(app => {
            const statusClass = app.status === "confirmed" ? "status-pill-confirmed" : "status-pill-pending";
            const docName = app.doctor ? app.doctor.user.name : "Specialist";
            const specialty = app.doctor ? app.doctor.specialty : "Medical Expert";
            const fees = app.doctor ? app.doctor.fees : 500.0;
            
            // Build action buttons
            let actionBtn = "";
            if (app.status === "pending") {
                actionBtn = `
                    <button class="btn-pay-confirm px-4 py-2 bg-gradient-teal-indigo text-white font-bold text-xs rounded-xl shadow-md glow-hover-teal transition duration-200 transform hover:scale-[1.03] active:scale-95 shrink-0" data-id="${app.id}">
                        Pay & Confirm (₹${fees})
                    </button>
                `;
            } else if (app.status === "confirmed") {
                actionBtn = `
                    <button class="btn-join-call px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition duration-200 transform hover:scale-[1.03] active:scale-95 shrink-0" data-id="${app.id}">
                        Join Video Call Room
                    </button>
                `;
            }
            
            return `
                <div class="glass-card p-4 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 text-lg font-bold">
                            👨‍⚕️
                        </div>
                        <div class="text-left">
                            <h4 class="font-bold text-white text-xs">${docName}</h4>
                            <p class="text-[10px] text-slate-400 mt-0.5">${specialty} | <span class="font-bold text-teal-400">${app.date}</span> at <span class="font-bold text-teal-400">${app.slot}</span></p>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
                        <span class="px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wide ${statusClass}">
                            ${app.status}
                        </span>
                        
                        ${actionBtn}
                        
                        <button class="btn-cancel-consult text-[10px] font-bold text-slate-500 hover:text-red-400 px-2 py-1.5 transition duration-150" data-id="${app.id}">
                            Cancel
                        </button>
                    </div>
                </div>
            `;
        }).join("");
        
        // Bind button triggers
        document.querySelectorAll(".btn-pay-confirm").forEach(btn => {
            btn.addEventListener("click", () => {
                const appId = btn.getAttribute("data-id");
                handleAppointmentCheckout(appId);
            });
        });
        
        document.querySelectorAll(".btn-join-call").forEach(btn => {
            btn.addEventListener("click", () => {
                const appId = btn.getAttribute("data-id");
                window.location.href = `consult.html?appointment_id=${appId}`;
            });
        });
        
        document.querySelectorAll(".btn-cancel-consult").forEach(btn => {
            btn.addEventListener("click", () => {
                const appId = btn.getAttribute("data-id");
                handleAppointmentCancellation(appId);
            });
        });
    }
    
    // 4. Render Past list
    if (past.length === 0) {
        pastContainer.innerHTML = `
            <div class="py-6 text-center text-slate-600 text-xs">
                No past appointment histories found.
            </div>
        `;
    } else {
        pastContainer.innerHTML = past.map(app => {
            const statusClass = app.status === "completed" ? "status-pill-confirmed" : "status-pill-cancelled";
            const docName = app.doctor ? app.doctor.user.name : "Specialist";
            const specialty = app.doctor ? app.doctor.specialty : "Medical Expert";
            
            let actionBtn = "";
            if (app.status === "completed") {
                actionBtn = `<button class="btn-view-presc text-[9px] font-bold text-teal-400 hover:text-white px-2 py-1 bg-slate-900 border border-slate-700 rounded-md transition duration-150 ml-2" data-id="${app.id}">View Prescription</button>`;
            }
            
            return `
                <div class="p-4 bg-slate-950/20 border border-slate-850/60 rounded-xl flex items-center justify-between opacity-80">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 text-sm">
                            📁
                        </div>
                        <div class="text-left">
                            <h4 class="font-bold text-slate-300 text-xs">${docName}</h4>
                            <p class="text-[9px] text-slate-500 mt-0.5">${specialty} | ${app.date} at ${app.slot}</p>
                        </div>
                    </div>
                    
                    <div class="flex items-center">
                        <span class="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide ${statusClass}">
                            ${app.status}
                        </span>
                        ${actionBtn}
                    </div>
                </div>
            `;
        }).join("");
        
        document.querySelectorAll(".btn-view-presc").forEach(btn => {
            btn.addEventListener("click", () => {
                const appId = btn.getAttribute("data-id");
                handleViewPrescription(appId);
            });
        });
    }
}

// Fetch AI chat histories
async function fetchDashboardAIHistory() {
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/ai/history`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const history = await response.json();
            renderAIHistory(history);
        }
    } catch (err) {
        console.error(err);
    }
}

function renderAIHistory(history) {
    if (history.length === 0) {
        aiHistoryContainer.innerHTML = `
            <div class="py-6 text-center text-slate-600 text-[10px]">
                No symptom logs recorded.
            </div>
        `;
        return;
    }
    
    // Take the last 5 records
    const recent = history.slice(-5).reverse();
    
    aiHistoryContainer.innerHTML = recent.map(item => {
        const dateObj = new Date(item.timestamp);
        const formattedDate = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        
        return `
            <div class="p-3 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-slate-700/60 transition duration-150 flex flex-col gap-2">
                <div class="flex justify-between items-center text-[9px]">
                    <span class="text-teal-400 font-semibold uppercase">🏥 Symptom Screen</span>
                    <span class="text-slate-500 font-mono">${formattedDate}</span>
                </div>
                
                <p class="text-[10px] text-slate-300 italic line-clamp-2">"${item.message}"</p>
                
                <a href="ai-assistant.html" class="text-[9px] font-bold text-teal-400 hover:text-white flex items-center gap-1 mt-1 self-start transition duration-150">
                    Review Insights & Referral →
                </a>
            </div>
        `;
    }).join("");
}

async function handleViewPrescription(appId) {
    viewPrescModal.classList.remove("hidden");
    viewPrescContent.innerHTML = `<div class="py-6 text-center text-slate-500 animate-pulse text-xs">Fetching prescription details...</div>`;
    
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments/${appId}/prescriptions`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        
        if (response.ok) {
            const presc = await response.json();
            
            const medsHtml = presc.medicines.map(m => `
                <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <p class="font-bold text-white text-xs">${m.name}</p>
                    <p class="text-[10px] text-teal-400 mt-1">Dosage: ${m.dosage}</p>
                </div>
            `).join("");
            
            viewPrescContent.innerHTML = `
                <div>
                    <h4 class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Prescribed Medicines</h4>
                    <div class="space-y-2">
                        ${medsHtml}
                    </div>
                </div>
                ${presc.notes ? `
                <div class="mt-4">
                    <h4 class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Clinical Notes</h4>
                    <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300">
                        ${presc.notes}
                    </div>
                </div>` : ''}
                <div class="mt-4 text-[9px] text-slate-500 text-right">
                    Issued on: ${new Date(presc.created_at).toLocaleString()}
                </div>
            `;
        } else {
            const err = await response.json();
            viewPrescContent.innerHTML = `<div class="py-6 text-center text-red-400 text-xs">${err.detail || 'Prescription not found.'}</div>`;
        }
    } catch (err) {
        viewPrescContent.innerHTML = `<div class="py-6 text-center text-red-400 text-xs">Error connecting to server.</div>`;
    }
}

// Cancel Booking
async function handleAppointmentCancellation(appId) {
    if (!confirm("Are you sure you want to cancel this virtual doctor consultation?")) return;
    
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/appointments/${appId}/cancel`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            showToast("Appointment Successfully Cancelled.");
            await fetchDashboardAppointments();
        } else {
            showToast("Failed to cancel session.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Error processing cancellation.", "error");
    }
}

// Checkout and pay directly from portal list
async function handleAppointmentCheckout(appId) {
    const token = await authService.getAuthToken();
    try {
        showToast("Initializing transaction order...", "info");
        
        const orderResponse = await fetch(`${CONFIG.API_BASE_URL}/payments/order/${appId}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (!orderResponse.ok) {
            throw new Error("Could not initialize payment transaction order.");
        }
        
        const orderData = await orderResponse.json();
        
        if (orderData.order_id.startsWith("order_mock_")) {
            await runMockPaymentCheckout(orderData, token);
        } else {
            runRazorpayLiveCheckout(orderData, token);
        }
    } catch (err) {
        console.error(err);
        showToast(err.message || "Checkout failed.", "error");
    }
}

// Dev Mock payments popup logic (identical to booking.js)
async function runMockPaymentCheckout(orderData, token) {
    const sandboxOverlay = document.createElement("div");
    sandboxOverlay.className = "fixed inset-0 bg-slate-950/90 z-[9999] flex flex-col items-center justify-center p-6";
    sandboxOverlay.innerHTML = `
        <div class="max-w-md w-full glass-panel p-8 rounded-2xl border border-teal-500/30 text-center space-y-6 glow-teal">
            <h4 class="text-lg font-bold text-white flex items-center justify-center gap-2">
                💳 MOCK PAYMENTS TERMINAL
            </h4>
            <div class="p-4 bg-slate-900 rounded-xl text-xs space-y-2 text-left text-slate-400">
                <p><span class="font-bold text-white">Merchant:</span> Antigravity Health LLC</p>
                <p><span class="font-bold text-white">Order Reference:</span> ${orderData.order_id}</p>
                <p><span class="font-bold text-white">Consultant:</span> ${orderData.doctor_name}</p>
                <p><span class="font-bold text-white">Amount Due:</span> ₹${(orderData.amount / 100).toFixed(2)}</p>
            </div>
            
            <div class="flex flex-col gap-3">
                <button id="btn-mock-success" class="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition duration-150">
                    Simulate Successful Transaction
                </button>
                <button id="btn-mock-fail" class="py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition duration-150">
                    Simulate Failed Transaction
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(sandboxOverlay);
    
    return new Promise((resolve) => {
        document.getElementById("btn-mock-success").addEventListener("click", async () => {
            sandboxOverlay.innerHTML = `
                <div class="text-center space-y-4">
                    <div class="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-3xl mx-auto glow-teal">✓</div>
                    <h4 class="text-lg font-bold text-white">Mock Transaction Captured!</h4>
                    <p class="text-xs text-slate-400">Authorizing scheduling tokens...</p>
                </div>
            `;
            
            try {
                const verifyResponse = await fetch(`${CONFIG.API_BASE_URL}/payments/verify/${orderData.appointment_id}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        razorpay_order_id: orderData.order_id,
                        razorpay_payment_id: `pay_mock_${Math.random().toString(36).substr(2, 9)}`,
                        razorpay_signature: `sig_mock_success`
                    })
                });
                
                setTimeout(async () => {
                    sandboxOverlay.remove();
                    if (verifyResponse.ok) {
                        showToast("Session Confirmed & Active!");
                        await fetchDashboardAppointments();
                    } else {
                        showToast("Signature verification failed.", "error");
                    }
                    resolve();
                }, 1000);
            } catch (err) {
                sandboxOverlay.remove();
                showToast("Verification request failed.", "error");
                resolve();
            }
        });
        
        document.getElementById("btn-mock-fail").addEventListener("click", () => {
            sandboxOverlay.remove();
            showToast("Mock transaction declined.", "error");
            resolve();
        });
    });
}

function runRazorpayLiveCheckout(orderData, token) {
    const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Antigravity Health",
        description: `Consultation Booking - ${orderData.doctor_name}`,
        order_id: orderData.order_id,
        handler: async function (response) {
            showToast("Payment captured! Verifying...", "info");
            try {
                const verifyResponse = await fetch(`${CONFIG.API_BASE_URL}/payments/verify/${orderData.appointment_id}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    })
                });
                
                if (verifyResponse.ok) {
                    showToast("Session Confirmed & Active!");
                    await fetchDashboardAppointments();
                } else {
                    showToast("Verification failed.", "error");
                }
            } catch (err) {
                showToast("Verification server error.", "error");
            }
        },
        prefill: {
            name: orderData.patient_name,
            email: orderData.patient_email
        },
        theme: {
            color: "#14b8a6"
        }
    };
    
    const rzp = new Razorpay(options);
    rzp.on('payment.failed', function (response){
        showToast(`Transaction aborted: ${response.error.description}`, "error");
    });
    rzp.open();
}

// Run Init
init();

// --- Medical Records & Timeline Logic ---
let globalRecords = [];

async function fetchMedicalRecords() {
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/records`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (response.ok) {
            globalRecords = await response.json();
            renderMedicalRecords(globalRecords);
            renderTimeline(globalRecords, globalAppointments || []);
        }
    } catch (err) {
        console.error("Error fetching records:", err);
    }
}

function renderMedicalRecords(records) {
    const recordsContainer = document.getElementById("medical-records-container");
    if (!records || records.length === 0) {
        recordsContainer.innerHTML = `<div class="py-6 text-center text-slate-500 text-xs">No records uploaded yet.</div>`;
        return;
    }
    
    recordsContainer.innerHTML = records.map(r => {
        let icon = "📄";
        if (r.record_type === "blood_report") icon = "🩸";
        if (r.record_type === "xray") icon = "🦴";
        if (r.record_type === "scan") icon = "🧠";
        
        return `
            <div class="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between hover:bg-slate-800/80 transition duration-150">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-lg">${icon}</div>
                    <div class="text-left">
                        <h4 class="font-bold text-slate-200 text-xs">${r.title}</h4>
                        <p class="text-[9px] text-slate-500 mt-0.5">${r.record_type.replace('_', ' ').toUpperCase()} • ${new Date(r.uploaded_at).toLocaleDateString()}</p>
                    </div>
                </div>
                <a href="${CONFIG.API_BASE_URL}${r.file_url}" target="_blank" class="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-teal-400 font-bold text-[10px] rounded-lg transition duration-150">View</a>
            </div>
        `;
    }).join("");
}

function renderTimeline(records, appointments) {
    const timelineContainer = document.getElementById("health-timeline-container");
    const timelineItems = [];
    
    records.forEach(r => {
        timelineItems.push({
            date: new Date(r.uploaded_at),
            title: `Uploaded ${r.record_type.replace('_', ' ')}`,
            desc: r.title,
            icon: "📎",
            color: "text-blue-400"
        });
    });
    
    appointments.forEach(a => {
        if (a.status === "completed") {
            timelineItems.push({
                date: new Date(a.date),
                title: "Consultation Completed",
                desc: `Dr. ${a.doctor ? a.doctor.user.name : "Specialist"} - ${a.doctor ? a.doctor.specialty : ""}`,
                icon: "🩺",
                color: "text-emerald-400"
            });
        }
    });
    
    timelineItems.sort((a, b) => b.date - a.date); // Sort descending
    
    if (timelineItems.length === 0) {
        timelineContainer.innerHTML = `<div class="py-6 text-center text-slate-500 text-xs pl-4">No events found in timeline.</div>`;
        return;
    }
    
    timelineContainer.innerHTML = timelineItems.map((item, index) => {
        const isLast = index === timelineItems.length - 1;
        return `
            <div class="relative pl-6 \${!isLast ? 'pb-6' : ''}">
                <div class="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-slate-700"></div>
                <div class="text-[9px] font-bold text-slate-500 mb-0.5">\${item.date.toLocaleDateString()}</div>
                <h4 class="text-xs font-bold text-white mb-1 flex items-center gap-1">
                    <span>\${item.icon}</span> <span class="\${item.color}">\${item.title}</span>
                </h4>
                <p class="text-[10px] text-slate-400">\${item.desc}</p>
            </div>
        `;
    }).join("");
}

// Upload Listener
const btnUpload = document.getElementById("btn-upload-record");
if(btnUpload) {
    btnUpload.addEventListener("click", async () => {
        const title = document.getElementById("record-title").value;
        const type = document.getElementById("record-type").value;
        const fileInput = document.getElementById("record-file");
        
        if (!title || !fileInput.files[0]) {
            showToast("Please enter a title and select a file.", "error");
            return;
        }
        
        const formData = new FormData();
        formData.append("title", title);
        formData.append("record_type", type);
        formData.append("file", fileInput.files[0]);
        
        const token = await authService.getAuthToken();
        const btnText = btnUpload.innerHTML;
        btnUpload.innerHTML = "Uploading...";
        btnUpload.disabled = true;
        
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/records/upload`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: formData
            });
            
            if (response.ok) {
                showToast("Record uploaded successfully!");
                document.getElementById("record-title").value = "";
                fileInput.value = "";
                await fetchMedicalRecords();
            } else {
                showToast("Failed to upload record.", "error");
            }
        } catch(err) {
            console.error(err);
            showToast("Upload error.", "error");
        } finally {
            btnUpload.innerHTML = btnText;
            btnUpload.disabled = false;
        }
    });
}
