# TalentBridge — AI-Powered Recruitment & Career Ecosystem

TalentBridge is a separated full-stack **React + Tailwind CSS (`frontend/`)** and **Node.js + Express + Prisma/SQLite (`backend/`)** recruitment platform built for capstone-grade end-to-end hiring workflows.

## Architecture

- `backend/` — Node.js + Express REST API (`http://localhost:5000`), Prisma ORM + SQLite (`prisma/dev.db`), JWT RBAC (`ADMIN`, `EMPLOYER`, `JOB_SEEKER`), Multer file uploads (`uploads/`), and deterministic AI scoring/ranking/roadmap/mock-interview services.
- `frontend/` — React 19 + Vite + Tailwind CSS v4 (`http://localhost:5173`), React Router v7, Context API auth, and role-based dashboards.

## Running Locally

1. **Start the Backend API**
   ```powershell
   cd backend
   npx prisma generate
   npx prisma db push
   node prisma/seed.js
   npm run dev
   ```
2. **Start the Frontend**
   ```powershell
   cd frontend
   npm run dev
   ```
   Open `http://localhost:5173`.

## 1-Click Demo Accounts (Password: `Demo1234!`)

- **Job Seeker:** `salome@talentbridge.dev`
- **Employer:** `employer@technova.io` (TechNova Labs)
- **Platform Admin:** `admin@talentbridge.io`
