import CONFIG from './config.js?v=4';
import { authService } from './auth/authService.js';

// Elements
const doctorsContainer = document.getElementById("doctors-container");
const filterSearch = document.getElementById("filter-search");
const filterSpecialty = document.getElementById("filter-specialty");
const btnResetFilters = document.getElementById("btn-reset-filters");
const navUserName = document.getElementById("nav-user-name");
const btnLogout = document.getElementById("btn-logout");

// Modal Elements
const bookingModal = document.getElementById("booking-modal");
const modalClose = document.getElementById("modal-close");
const modalDocName = document.getElementById("modal-doc-name");
const modalDocSpecialty = document.getElementById("modal-doc-specialty");
const modalDocFees = document.getElementById("modal-doc-fees");
const bookingDate = document.getElementById("booking-date");
const modalSlotsContainer = document.getElementById("modal-slots-container");
const btnSubmitBooking = document.getElementById("btn-submit-booking");

let doctorsList = [];
let selectedDoctor = null;
let selectedSlot = null;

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
    
    btnLogout.addEventListener("click", async () => {
        await authService.logOut();
        window.location.href = "auth.html";
    });
    
    // Bind dynamic filter events
    filterSearch.addEventListener("input", filterDoctors);
    filterSpecialty.addEventListener("change", filterDoctors);
    
    btnResetFilters.addEventListener("click", () => {
        filterSearch.value = "";
        filterSpecialty.value = "";
        filterDoctors();
    });
    
    // Configure Date Input Bounds (Cannot book in the past)
    const today = new Date().toISOString().split('T')[0];
    bookingDate.setAttribute("min", today);
    
    bookingDate.addEventListener("change", loadDoctorSlots);
    
    // Modal controls
    modalClose.addEventListener("click", closeBookingModal);
    
    // Booking transaction submission
    btnSubmitBooking.addEventListener("click", handleBookingCheckout);
    
    // Initial fetch
    await fetchDoctors();
}

// Fetch Doctors from Backend API
async function fetchDoctors() {
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/doctors`);
        if (response.ok) {
            doctorsList = await response.json();
            renderDoctors(doctorsList);
        } else {
            showToast("Failed to load doctor database.", "error");
        }
    } catch (err) {
        console.error(err);
        showToast("Backend Server is unreachable.", "error");
    }
}

// Render Doctor Cards
function renderDoctors(list) {
    if (list.length === 0) {
        doctorsContainer.innerHTML = `
            <div class="col-span-full py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                No doctors matched your criteria. Try adjusting your search query.
            </div>
        `;
        return;
    }
    
    doctorsContainer.innerHTML = list.map(doc => `
        <div class="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-6 items-start pulse-border-hover">
            <!-- Doctor Icon Avatar -->
            <div class="w-20 h-20 rounded-2xl bg-gradient-teal-indigo flex items-center justify-center text-white text-3xl font-extrabold shrink-0 shadow-lg glow-teal">
                🧑‍⚕️
            </div>
            
            <div class="flex-1 space-y-3">
                <div class="flex justify-between items-start">
                    <div>
                        <h3 class="text-lg font-bold text-white">${doc.user.name}</h3>
                        <p class="text-xs text-teal-400 font-semibold mt-0.5">${doc.specialty}</p>
                    </div>
                    <div class="flex items-center gap-1 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded-lg text-xs font-bold text-teal-400">
                        ⭐ <span>${doc.rating.toFixed(1)}</span>
                    </div>
                </div>
                
                <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${doc.bio || 'No medical bio provided.'}</p>
                
                <div class="flex items-center justify-between pt-3 border-t border-slate-850">
                    <div>
                        <p class="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Experience</p>
                        <p class="text-xs font-bold text-slate-200">${doc.experience_years} Years</p>
                    </div>
                    <div>
                        <p class="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Consultation Fee</p>
                        <p class="text-md font-extrabold text-teal-400">₹${doc.fees.toFixed(2)}</p>
                    </div>
                    <button class="btn-book-now px-4 py-2 bg-gradient-teal-indigo text-white font-semibold text-xs rounded-xl shadow-md transition duration-200 transform hover:scale-[1.03] active:scale-95 glow-hover-teal" data-id="${doc.id}">
                        Book Appointment
                    </button>
                </div>
            </div>
        </div>
    `).join("");
    
    // Bind Book Now button clicks
    const bookButtons = document.querySelectorAll(".btn-book-now");
    bookButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const docId = parseInt(btn.getAttribute("data-id"));
            openBookingModal(docId);
        });
    });
}

// Filter Doctors Locally
function filterDoctors() {
    const query = filterSearch.value.toLowerCase();
    const specialty = filterSpecialty.value;
    
    const filtered = doctorsList.filter(doc => {
        const matchesQuery = doc.user.name.toLowerCase().includes(query) || 
                             (doc.bio && doc.bio.toLowerCase().includes(query)) ||
                             doc.specialty.toLowerCase().includes(query);
                             
        const matchesSpecialty = !specialty || doc.specialty === specialty;
        
        return matchesQuery && matchesSpecialty;
    });
    
    renderDoctors(filtered);
}

// Open Booking Modal
function openBookingModal(docId) {
    selectedDoctor = doctorsList.find(d => d.id === docId);
    if (!selectedDoctor) return;
    
    selectedSlot = null;
    btnSubmitBooking.disabled = true;
    
    modalDocName.textContent = selectedDoctor.user.name;
    modalDocSpecialty.textContent = selectedDoctor.specialty;
    modalDocFees.textContent = `₹ ${selectedDoctor.fees.toFixed(2)}`;
    
    // Reset Date & Slots
    bookingDate.value = "";
    modalSlotsContainer.innerHTML = `
        <p class="col-span-full text-xs text-slate-500 text-center py-4 border border-dashed border-slate-800 rounded-lg">
            Please pick a consultation date to fetch openings.
        </p>
    `;
    
    bookingModal.classList.remove("hidden");
}

function closeBookingModal() {
    bookingModal.classList.add("hidden");
    selectedDoctor = null;
    selectedSlot = null;
}

// Fetch and Render Time Slots
async function loadDoctorSlots() {
    const date = bookingDate.value;
    if (!date || !selectedDoctor) return;
    
    modalSlotsContainer.innerHTML = `
        <p class="col-span-full text-xs text-slate-400 text-center py-4 animate-pulse">
            Checking clinical scheduler...
        </p>
    `;
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/doctors/${selectedDoctor.id}/slots?date_str=${date}`);
        if (response.ok) {
            const slots = await response.json();
            renderSlots(slots);
        } else {
            modalSlotsContainer.innerHTML = `
                <p class="col-span-full text-xs text-red-400 text-center py-4">
                    Failed to fetch slot availabilities.
                </p>
            `;
        }
    } catch (err) {
        console.error(err);
        modalSlotsContainer.innerHTML = `
            <p class="col-span-full text-xs text-red-500 text-center py-4">
                Connection lost with clinical calendar.
            </p>
        `;
    }
}

function renderSlots(slots) {
    if (slots.length === 0) {
        modalSlotsContainer.innerHTML = `
            <p class="col-span-full text-xs text-amber-500 text-center py-4 border border-dashed border-amber-950 bg-amber-950/10 rounded-lg">
                No slots open for this date. Select another day.
            </p>
        `;
        selectedSlot = null;
        btnSubmitBooking.disabled = true;
        return;
    }
    
    modalSlotsContainer.innerHTML = slots.map(slot => `
        <button class="slot-pill py-2 px-3 bg-slate-900 border border-slate-800 rounded-xl text-center text-xs font-semibold text-slate-300 hover:text-white hover:border-teal-500/40 transition duration-150" data-slot="${slot}">
            ${slot}
        </button>
    `).join("");
    
    const slotPills = document.querySelectorAll(".slot-pill");
    slotPills.forEach(pill => {
        pill.addEventListener("click", () => {
            // Deactivate previous active
            slotPills.forEach(p => {
                p.classList.remove("bg-teal-500/20", "border-teal-500", "text-teal-400");
                p.classList.add("bg-slate-900", "border-slate-800", "text-slate-300");
            });
            
            // Activate selected
            pill.classList.remove("bg-slate-900", "border-slate-800", "text-slate-300");
            pill.classList.add("bg-teal-500/20", "border-teal-500", "text-teal-400");
            
            selectedSlot = pill.getAttribute("data-slot");
            btnSubmitBooking.disabled = false;
        });
    });
}

// Submit Booking & Checkout
async function handleBookingCheckout() {
    if (!selectedDoctor || !selectedSlot || !bookingDate.value) return;
    
    btnSubmitBooking.disabled = true;
    btnSubmitBooking.innerHTML = `
        <span class="animate-pulse">Booking Session...</span>
    `;
    
    const token = await authService.getAuthToken();
    try {
        // Step 1: Create appointment record on backend
        const appResponse = await fetch(`${CONFIG.API_BASE_URL}/appointments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                doctor_id: selectedDoctor.id,
                date: bookingDate.value,
                slot: selectedSlot
            })
        });
        
        if (!appResponse.ok) {
            const errText = await appResponse.text();
            throw new Error(`Booking creation failed: ${errText}`);
        }
        
        const appointment = await appResponse.json();
        
        // Step 2: Request Payment Order Details
        const orderResponse = await fetch(`${CONFIG.API_BASE_URL}/payments/order/${appointment.id}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (!orderResponse.ok) {
            throw new Error("Could not initialize payment transaction order.");
        }
        
        const orderData = await orderResponse.json();
        
        // Step 3: Trigger payment gateway (or Mock sandbox)
        if (orderData.order_id.startsWith("order_mock_")) {
            await runMockPaymentCheckout(orderData, token);
        } else {
            runRazorpayLiveCheckout(orderData, token);
        }
        
    } catch (err) {
        console.error(err);
        showToast(err.message || "Scheduling checkout failed.", "error");
        btnSubmitBooking.disabled = false;
        btnSubmitBooking.textContent = "Secure Checkout & Schedule";
    }
}

// Dev Mock Sandbox payment flow
async function runMockPaymentCheckout(orderData, token) {
    showToast("Launching Dev Mock payment terminal...", "info");
    
    // Render a temporary overlay simulating processing sandbox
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
            
            // Submitting Mock Success Signature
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
                
                setTimeout(() => {
                    sandboxOverlay.remove();
                    if (verifyResponse.ok) {
                        showToast("Appointment Booked Successfully!");
                        closeBookingModal();
                        window.location.href = "dashboard.html";
                    } else {
                        showToast("Signature verification failed.", "error");
                        btnSubmitBooking.disabled = false;
                        btnSubmitBooking.textContent = "Secure Checkout & Schedule";
                    }
                    resolve();
                }, 1000);
            } catch (err) {
                sandboxOverlay.remove();
                showToast("Verification request failed.", "error");
                btnSubmitBooking.disabled = false;
                btnSubmitBooking.textContent = "Secure Checkout & Schedule";
                resolve();
            }
        });
        
        document.getElementById("btn-mock-fail").addEventListener("click", () => {
            sandboxOverlay.remove();
            showToast("Mock transaction declined by user.", "error");
            btnSubmitBooking.disabled = false;
            btnSubmitBooking.textContent = "Secure Checkout & Schedule";
            resolve();
        });
    });
}

// Live Razorpay payment overlay trigger
function runRazorpayLiveCheckout(orderData, token) {
    const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Antigravity Health",
        description: `Consultation Booking - ${orderData.doctor_name}`,
        order_id: orderData.order_id,
        handler: async function (response) {
            showToast("Payment captured! Verifying signature...", "info");
            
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
                    showToast("Appointment Booked Successfully!");
                    closeBookingModal();
                    window.location.href = "dashboard.html";
                } else {
                    showToast("Verification failed. Contact administrator.", "error");
                    btnSubmitBooking.disabled = false;
                    btnSubmitBooking.textContent = "Secure Checkout & Schedule";
                }
            } catch (err) {
                showToast("Could not contact server to verify transaction.", "error");
                btnSubmitBooking.disabled = false;
                btnSubmitBooking.textContent = "Secure Checkout & Schedule";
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
        showToast(`Payment Failed: ${response.error.description}`, "error");
        btnSubmitBooking.disabled = false;
        btnSubmitBooking.textContent = "Secure Checkout & Schedule";
    });
    rzp.open();
}

// Run Initialization
init();
