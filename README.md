# MediConnect — Full-Stack MERN Telemedicine Management System

A complete, production-ready Telemedicine Management System built with **MongoDB, Express.js, React (Vite + Tailwind CSS), Node.js, and Socket.io**.

## Key Features
- **Role-Based Authentication & Authorization (JWT + bcrypt):**
  - **Patients:** Register, browse doctors by specialization, book appointments (text chat), join live chat consultations, view digital prescriptions, and manage medical records.
  - **Doctors:** Manage availability schedules, view daily patient queue, conduct real-time text chat consultations, and issue structured e-prescriptions.
  - **Admins:** View platform analytics, verify/approve doctor registrations, and manage users & appointments.
- **Real-Time Consultation Room (Socket.io):**
  - Instant, real-time text chat consultation room between doctor and patient.
- **Digital E-Prescription Engine:**
  - Doctors can add medications, dosage, frequency, duration, and clinical notes; patients can view and print prescriptions directly.
- **Database Seeder:**
  - Pre-configured seed script (`npm run seed`) with sample Admin, Doctors, Patients, and Appointments for immediate testing.

---

## Project Structure
```text
telemedicine-mern-system/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/authMiddleware.js
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   ├── services/api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

---

## Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local MongoDB instance on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Populates sample Admin, Doctors, Patients & Appointments
npm run dev    # Starts Express + Socket.io server on http://localhost:5000
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev    # Starts Vite React app on http://localhost:5173
```

---

## Demo Login Credentials (After `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@mediconnect.in` | `Password@123` |
| **Doctor (Cardiology)** | `dr.sharma@mediconnect.in` | `Password@123` |
| **Doctor (Dermatology)** | `dr.iyer@mediconnect.in` | `Password@123` |
| **Patient** | `rahul@example.com` | `Password@123` |


LIVE DEMO LINK : https://telemedicine-management-system-3.onrender.com/
