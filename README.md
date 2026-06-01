# 🏥 AI-Powered Telemedicine & Healthcare Platform

A production-grade healthcare SaaS platform offering AI symptom checking, role-based dashboards (Patient/Doctor), secure video consultations, and live payment processing.

![Platform Overview](https://via.placeholder.com/1200x600.png?text=AI+Telemedicine+Platform)

---

## ✨ Key Features

- 🤖 **AI Symptom Checker**: Powered by Google's Gemini AI, patients can get preliminary health insights before booking a doctor.
- 🔐 **Production Authentication**: Integrated Firebase Auth with Role-Based Access Control (RBAC) ensuring patients, doctors, and admins are securely isolated.
- 📅 **Smart Appointment Booking**: Built-in race-condition protections to prevent double-booking. Includes slot locking and cascading data integrity.
- 📹 **Secure Video Consultations**: Integrated with Jitsi Meet for seamless, unique virtual consultation rooms.
- 💳 **Payment Processing**: Integrated Razorpay for live, secure consultation fee processing with cryptographic signature verification.
- 🛡️ **Robust Security**: API is rate-limited via SlowAPI (DDoS protection) and strictly secured with JWT middleware.

---

## 🛠️ Technology Stack

### Frontend
- **HTML5/CSS3/JavaScript (ES6+)**: No-build vanilla architecture for extreme speed and simplicity.
- **Tailwind CSS (Concepts)**: Utility-driven responsive styling.
- **Firebase SDK**: Client-side authentication handling.

### Backend
- **FastAPI (Python)**: High-performance async API backend.
- **PostgreSQL**: Production relational database architecture (via Neon.tech).
- **SQLAlchemy & Alembic**: ORM and secure database migration tracking.
- **SlowAPI**: Rate limiting and endpoint abuse protection.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["Web Browser / Mobile"] -->|HTTPS| Vercel["Vercel Frontend CDN"]
    Vercel -->|API Requests| FastAPI["Render Backend - FastAPI"]
    
    subgraph Backend Infrastructure
    FastAPI <-->|SQLAlchemy| DB[("PostgreSQL Database")]
    FastAPI -->|Verification| Firebase["Firebase Admin SDK"]
    end
    
    subgraph External Integrations
    FastAPI -->|Symptom Analysis| Gemini["Google Gemini AI"]
    FastAPI -->|Payments| Razorpay["Razorpay Gateway"]
    Client -->|WebRTC| Jitsi["Jitsi Video Meet"]
    Client -->|OAuth/Email| FirebaseAuth["Firebase Auth"]
    end
```

---

## 💼 Resume Optimization Profile
If you are adding this to your resume, here is the recommended bullet point:

> **Developed a production-ready AI-powered healthcare and telemedicine SaaS platform with secure Firebase authentication, PostgreSQL cloud infrastructure, Gemini AI symptom analysis, Razorpay payment integration, Jitsi-based video consultations, RBAC security architecture, Alembic migrations, rate-limited APIs, and cloud deployment using Render and Vercel.**

---

## 🚀 Deployment Guide

This project is architected for a modern cloud environment.

### 1. Database (Neon PostgreSQL)
1. Create a free PostgreSQL instance on [Neon.tech](https://neon.tech).
2. Copy the connection string.

### 2. Backend (Render)
1. Connect this repository to [Render](https://render.com).
2. The provided `render.yaml` will automatically configure the build and start commands (`uvicorn backend.main:app --host 0.0.0.0 --port 10000`).
3. Add your Environment Variables:
   - `DATABASE_URL` (From Neon)
   - `FIREBASE_CREDENTIALS_PATH`
   - `GEMINI_API_KEY`
   - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
   - `JWT_SECRET`

### 3. Frontend (Vercel)
1. Connect this repository to [Vercel](https://vercel.com).
2. The provided `vercel.json` will automatically route the SPA correctly.
3. The frontend `config.js` will dynamically point to your Render backend URL!

### 4. Firebase Configuration
1. Ensure you add both your Render and Vercel production domains to the **Authorized Domains** list inside your Firebase Console.

---

## 💻 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/ai-healthcare.git
cd ai-healthcare
```

### 2. Setup the Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Environment Variables
Create a `backend/.env` file:
```env
DATABASE_URL=sqlite:///./healthcare.db
ENVIRONMENT=development
JWT_SECRET=super_secret_dev_key
GEMINI_API_KEY=your_gemini_key
```

### 4. Run Migrations & Start Server
```bash
alembic upgrade head
uvicorn main:app --reload
```

### 5. Start Frontend
Simply open `frontend/index.html` via a Live Server, or access `http://localhost:8000` directly as FastAPI mounts the frontend!

---

## 🔒 Security Architecture
- **JWT Verification**: Frontend Firebase tokens are cryptographically verified on the backend using the Firebase Admin SDK.
- **Database Constraints**: Multi-column `UniqueConstraints` at the database level ensure logical consistency regardless of API concurrency.
- **Cascading Deletes**: `ondelete="CASCADE"` enforces relational integrity.

---
*Built as a scalable MVP demonstrating production-grade engineering principles.*
