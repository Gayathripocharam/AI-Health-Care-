import CONFIG from './config.js?v=4';
import { authService } from './auth/authService.js';

// Elements
const chatMessagesContainer = document.getElementById("chat-messages-container");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const btnClearChat = document.getElementById("btn-clear-chat");
const symptomChips = document.querySelectorAll(".symptom-chip");
const navUserName = document.getElementById("nav-user-name");
const btnLogout = document.getElementById("btn-logout");

let isSubmitting = false;

// Notification helper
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
    }, 3000);
}

// Ensure the user is authorized before doing anything
async function initializeApp() {
    await authService.requireAuth();
    
    // Set user profile details
    if (authService.currentUser) {
        navUserName.textContent = authService.currentUser.name;
    }
    
    // Configure logouts
    btnLogout.addEventListener("click", async () => {
        await authService.logOut();
        window.location.href = "auth.html";
    });
    
    // Bind click events on chips
    symptomChips.forEach(chip => {
        chip.addEventListener("click", () => {
            const text = chip.getAttribute("data-symptom");
            chatInput.value = text;
            chatInput.focus();
            
            // Automatically submit for the user!
            submitChatMessage(text);
        });
    });
    
    // Clear chat logic
    btnClearChat.addEventListener("click", () => {
        chatMessagesContainer.innerHTML = `
            <div class="flex gap-4 max-w-2xl animate-fade-in-up">
                <div class="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 shadow-md">
                    🤖
                </div>
                <div class="chat-bubble-ai px-5 py-4 rounded-2xl text-sm leading-relaxed text-slate-200">
                    <p class="font-bold text-white mb-1">Hello! I am your AI Health Assistant.</p>
                    How are you feeling today? Please describe any symptoms you are experiencing.
                </div>
            </div>
        `;
        showToast("Screen cleared!");
    });
    
    // Load historical chat records
    await loadChatHistory();
}

// Load Chat History
async function loadChatHistory() {
    const token = await authService.getAuthToken();
    if (!token) return;
    
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/ai/history`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const history = await response.json();
            if (history.length > 0) {
                // Clear initial placeholder and render actual history
                chatMessagesContainer.innerHTML = "";
                history.forEach(item => {
                    renderMessage(item.message, "patient");
                    renderMessage(item.response, "ai");
                });
                scrollToBottom();
            }
        }
    } catch (error) {
        console.error("Could not fetch chat history:", error);
    }
}

// Render message in container
function renderMessage(text, sender) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `flex gap-4 max-w-3xl ${sender === 'patient' ? 'justify-end ml-auto' : 'mr-auto'} animate-fade-in-up w-full`;
    
    if (sender === "patient") {
        messageDiv.innerHTML = `
            <div class="chat-bubble-patient px-5 py-4 rounded-2xl text-sm leading-relaxed text-slate-200 shadow-md">
                ${escapeHTML(text)}
            </div>
            <div class="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-md">
                👤
            </div>
        `;
    } else {
        // AI message parses JSON
        let data;
        try {
            data = typeof text === "string" ? JSON.parse(text) : text;
        } catch(e) {
            // Fallback for older string messages
            data = {
                condition: "Unknown Condition",
                severity: "Low",
                specialist: "General Physician",
                advice: text
            };
        }

        let severityClass = "bg-teal-500/20 text-teal-400 border-teal-500/30";
        let isEmergency = false;
        
        if (data.severity === "Moderate") {
            severityClass = "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
        } else if (data.severity === "High" || data.severity === "Critical") {
            severityClass = "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse";
            isEmergency = true;
        }

        let emergencyHtml = isEmergency ? `
            <div class="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 shadow-lg">
                <span class="text-xl">🚨</span>
                <div>
                    <h4 class="text-red-400 font-bold text-xs uppercase tracking-wider mb-0.5">Emergency Warning</h4>
                    <p class="text-xs text-slate-300">Your symptoms suggest a potentially severe condition. Please seek immediate medical attention or call emergency services.</p>
                </div>
            </div>
        ` : "";

        messageDiv.innerHTML = `
            <div class="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 shadow-md mt-1">
                🤖
            </div>
            <div class="flex-1 w-full">
                ${emergencyHtml}
                <div class="chat-bubble-ai px-5 py-4 rounded-2xl text-sm leading-relaxed text-slate-200 shadow-md border border-slate-700/50 w-full max-w-2xl">
                    <div class="flex items-center justify-between mb-3 pb-3 border-b border-slate-700/50">
                        <h3 class="font-bold text-white flex items-center gap-2">
                            <span class="text-lg">🩺</span> ${escapeHTML(data.condition || 'General Analysis')}
                        </h3>
                        <span class="px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${severityClass}">
                            Severity: ${escapeHTML(data.severity || 'Low')}
                        </span>
                    </div>
                    
                    <div class="mb-4">
                        <h4 class="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">Medical Advice</h4>
                        <p class="text-slate-300 text-sm whitespace-pre-wrap">${escapeHTML(data.advice || '')}</p>
                    </div>

                    <div class="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between mt-4">
                        <div>
                            <h4 class="text-[10px] uppercase tracking-wider text-teal-400 font-bold mb-0.5">Recommended Specialist</h4>
                            <p class="text-white font-semibold text-sm">${escapeHTML(data.specialist || 'General Physician')}</p>
                        </div>
                        <a href="book.html" class="px-3 py-1.5 bg-gradient-teal-indigo hover:opacity-90 text-white text-xs font-bold rounded-lg shadow-md transition duration-200 inline-block text-center">
                            Book Now
                        </a>
                    </div>
                    
                    <div class="mt-4 pt-3 border-t border-slate-700/50">
                        <p class="text-[9px] text-slate-500 italic text-center w-full">
                            ⚠️ Disclaimer: AI responses are informational only and not professional medical advice.
                        </p>
                    </div>
                </div>
            </div>
        `;
    }
    
    chatMessagesContainer.appendChild(messageDiv);
}

// Escape HTML utility
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Scroll to bottom
function scrollToBottom() {
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
}

// Show Typing Indicator
function createTypingIndicator() {
    const indicator = document.createElement("div");
    indicator.id = "typing-indicator";
    indicator.className = "flex gap-4 max-w-2xl animate-fade-in-up mr-auto";
    indicator.innerHTML = `
        <div class="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0 shadow-md">
            🤖
        </div>
        <div class="chat-bubble-ai px-6 py-4 rounded-2xl flex items-center gap-1.5 shadow-md">
            <span class="text-xs text-teal-400 font-semibold mr-1">Clinical Screening...</span>
            <div class="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
            <div class="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            <div class="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" style="animation-delay: 0.3s"></div>
        </div>
    `;
    chatMessagesContainer.appendChild(indicator);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById("typing-indicator");
    if (indicator) indicator.remove();
}

// Submit Chat Message
async function submitChatMessage(messageText) {
    if (!messageText || !messageText.trim() || isSubmitting) return;
    
    isSubmitting = true;
    chatInput.disabled = true;

    // Clear Input
    chatInput.value = "";
    
    // 1. Render patient message
    renderMessage(messageText, "patient");
    scrollToBottom();
    
    // 2. Create Typing Indicator
    createTypingIndicator();
    
    // 3. Request analysis from FastAPI backend
    const token = await authService.getAuthToken();
    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/ai/analyze_symptoms`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ message: messageText })
        });
        
        removeTypingIndicator();
        
        if (response.ok) {
            const chatResult = await response.json();
            renderMessage(chatResult.response, "ai");
            scrollToBottom();
        } else {
            const errText = await response.text();
            showToast(`Backend Error: ${errText}`, "error");
            renderMessage("I encountered a system issue while processing your symptoms. Please ensure the backend server is running and try again.", "ai");
        }
    } catch (error) {
        removeTypingIndicator();
        console.error("Chat request error:", error);
        showToast("Cannot connect to server. Is uvicorn running?", "error");
        renderMessage("Connection failed. Please ensure the FastAPI backend is running locally at `http://127.0.0.1:8000`.", "ai");
    } finally {
        isSubmitting = false;
        chatInput.disabled = false;
        chatInput.focus();
    }
}

// Handle Form Submission
chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (text) {
        submitChatMessage(text);
    }
});

// Run Init
initializeApp();
