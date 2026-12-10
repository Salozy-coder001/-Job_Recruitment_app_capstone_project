# TalentBridge — AI-Powered Job Recruitment & Career Management Ecosystem

**Live Application:** [https://talentbridge-job-recruitment.vercel.app](https://talentbridge-job-recruitment.vercel.app)  
**API Base URL:** `https://talentbridge-job-recruitment.vercel.app/api`  
**GitHub Repository:** [Salozy-coder001/-Job_Recruitment_app_capstone_project](https://github.com/Salozy-coder001/-Job_Recruitment_app_capstone_project)

---

## 1. Project Proposal Summary

### Purpose & Problem Statement
Traditional job boards leave applicants without actionable feedback while overwhelming recruiters with unranked resumes. **TalentBridge** solves both sides of the hiring funnel by unifying Job Seekers, Employers, and Platform Administrators inside one transparent talent management platform featuring deterministic ATS scoring, weighted candidate ranking, live stage tracking, guided skill roadmaps, interview scheduling, and mock interview coaching.

### Objectives & Target Users (RBAC Roles)
- **Job Seeker (`JOB_SEEKER` / `CUSTOMER` segment):** Build profiles, manage skills/education/experience, upload resumes for 0–100 ATS scoring, view job match percentages, track applications across six stages (`APPLIED → UNDER_REVIEW → SHORTLISTED → INTERVIEW → ACCEPTED / REJECTED`), follow career roadmaps, practice AI mock interviews, record 60-second video intros, and publish portfolio pages.
- **Employer (`EMPLOYER` / `VENDOR` segment):** Create verified company profiles, publish/edit/close job postings, inspect ATS-ranked applicant pipelines (`GET /api/ats/rank/:jobId`), download CVs, shortlist/reject candidates, schedule/reschedule/cancel interviews with meeting links, and review hiring funnel analytics.
- **Platform Administrator (`ADMIN` role):** Verify or reject employer companies, moderate fraudulent job listings, suspend/reactivate user accounts, send system notifications, and monitor growth/industry charts via a restricted admin console.

---

## 2. Features & Project Scope

### Public Experience
- **Home Page (`/`):** Executive hero showcase, global job search bar, featured open roles, verified hiring companies, and role portal entry links.
- **About Page (`/about`):** Platform mission, vision, and fair-hiring trust architecture.
- **Job Directory (`/jobs`):** Full search and multi-criteria filters (`Location`, `Experience Level`, `Job Type`, `Work Mode`, `Industry`, `Salary Range`) plus sorting (`Best Match`, `Newest`, `Highest Salary`).
- **Job Details (`/jobs/:id`):** Role breakdown, skill-gap analyzer, company reviews, optional anonymous screening toggle, inline resume upload + cover letter upload/text apply form.
- **Dark & Light Mode:** Persistent theme toggle (`tb_theme`) across desktop and mobile navigation, responsive down to compact Android screen sizes (`>= 240px`).

### Role Portals & Workspaces
- **Job Seeker Portal (`/seeker-portal` -> `/seeker/*`):** Overview KPIs, Profile & Video Intro, ATS Resume Analyzer, Real-Time Application Tracker, Job Recommendations & Career Roadmap, AI Interview Practice, Public Portfolio (`/portfolio/:slug`).
- **Employer Portal (`/employer-portal` -> `/employer/*`):** Hiring Overview KPIs, Company Profile & Verification, Job CRUD Manager, ATS-Ranked Applicant Review & CV Downloads, Interview Scheduler, Employer Analytics.
- **Admin Console (`/tb-admin-access` -> `/admin`):** Restricted administrative entry (hidden from public navigation) with System Analytics (`Users Growth`, `Applications Per Month`, `Top Industries`, `Most Applied Jobs`), Company Verification, User Management, and Job Moderation.

---

## 3. System Architecture & Folder Structure

```text
Capstone project3/
├── vercel.json                     # Vercel Services orchestration (frontend + backend)
├── frontend/                       # React 19 + Vite + Tailwind CSS v4 SPA
│   ├── index.html
│   └── src/
│       ├── pages/                  # Public, Seeker, Employer, Admin, Portal login pages
│       ├── components/             # Navbar, ProtectedRoute, ScoreRing, VideoIntroRecorder
│       ├── layouts/                # MainLayout, DashboardLayout
│       ├── services/               # REST API client & file download helpers
│       ├── hooks/                  # useAuth
│       ├── context/                # AuthContext, ThemeContext
│       ├── routes/                 # Route guards & structure
│       └── assets/                 # Visual assets & styling
└── backend/                        # Node.js + Express 5 REST API + Prisma ORM
    ├── prisma/
    │   ├── schema.prisma           # Active SQLite Prisma schema
    │   ├── schema.mysql.prisma     # MySQL 8+ ready Prisma schema (13 mapped tables)
    │   └── seed.js                 # Database seeder
    ├── docs/
    │   ├── schema.mysql.sql        # Raw MySQL DDL + sample inspection queries
    │   └── TalentBridge.postman_collection.json
    ├── tests/
    │   └── api.smoke.test.mjs      # Automated API validation, RBAC, and CRUD tests
    └── src/
        ├── config/                 # env.js, prisma.js
        ├── controllers/            # auth, user, company, job, application, resume, ats, interview, notification, recommendation, analytics
        ├── routes/                 # 11 modular Express routers
        ├── middleware/             # JWT RBAC (requireAuth/requireRole/requireSegment) & Multer upload
        ├── models/                 # Domain definitions
        ├── services/               # Deterministic AI scoring/matching/roadmap & seedService
        ├── utils/                  # Slug & helper utilities
        └── server.js               # Express entry point
```

---

## 4. Relational Database Design (13 Core Tables)

| Table | Primary Key | Key Relationships (Foreign Keys) |
| --- | --- | --- |
| `users` | `id` | Unique `email`; parent of `company_profiles`, `job_seeker_profiles`, `resumes`, `applications`, `interviews`, `notifications`, `saved_jobs`, `company_reviews` |
| `company_profiles` | `id` | `userId -> users.id` (`1:1`, cascade); parent of `jobs`, `company_reviews` |
| `job_seeker_profiles` | `id` | `userId -> users.id` (`1:1`, cascade); parent of `user_skills` |
| `skills` | `id` | Unique `name`; linked via `user_skills` and `job_skills` |
| `user_skills` | `id` | `jobSeekerProfileId -> job_seeker_profiles.id`, `skillId -> skills.id` (composite unique) |
| `jobs` | `id` | `companyId -> company_profiles.id` (`N:1`, cascade) |
| `job_skills` | `id` | `jobId -> jobs.id`, `skillId -> skills.id` (composite unique) |
| `resumes` | `id` | `userId -> users.id` (`N:1`, cascade) |
| `applications` | `id` | `jobId -> jobs.id`, `userId -> users.id` (unique pair per applicant/job) |
| `interviews` | `id` | `applicationId -> applications.id` (`1:1`), `jobId -> jobs.id`, `employerId -> users.id`, `seekerId -> users.id` |
| `notifications` | `id` | `userId -> users.id` (`N:1`, cascade) |
| `saved_jobs` | `id` | `userId -> users.id`, `jobId -> jobs.id` (unique pair) |
| `company_reviews` | `id` | `companyId -> company_profiles.id`, `userId -> users.id` |

### MySQL Configuration & Local/Cloud Note
- **Hosted MySQL Ready:** See [`backend/prisma/schema.mysql.prisma`](backend/prisma/schema.mysql.prisma) and [`backend/docs/schema.mysql.sql`](backend/docs/schema.mysql.sql). Point `DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/talentbridge"` in `backend/.env` and run `npx prisma generate --schema=prisma/schema.mysql.prisma && npx prisma db push --schema=prisma/schema.mysql.prisma`.
- **Known Limitation (Current Live Deployment):** The live Vercel deployment uses the bundled SQLite file (`prisma/dev.db` copied to `/tmp/dev.db` on serverless cold start) so zero external DB setup is required for demoing. Because Vercel Serverless `/tmp` is ephemeral across container recycles, runtime writes persist during warm requests and reset on cold starts until a hosted MySQL database `DATABASE_URL` is connected.

---

## 5. REST API Endpoints Reference

| Module | Method & Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| **Health** | `GET /api/health` | Public | Service health check |
| **Auth** | `POST /api/auth/register` | Public | Register Job Seeker or Employer |
| **Auth** | `POST /api/auth/login` | Public | Portal-aware JWT login |
| **Auth** | `POST /api/auth/forgot-password` / `reset-password` | Public | Password reset token flow |
| **Auth** | `POST /api/auth/verify-email` / `GET /api/auth/me` | Auth | Email verification & current session |
| **Users** | `GET / PUT /api/users/profile` | Auth | View/update user & seeker profile |
| **Users** | `PUT /api/users/change-password` | Auth | Update account password |
| **Users** | `PATCH /api/users/segment`, `POST /api/users/vendor/enable` | Auth | Multi-segment mode switching |
| **Users** | `GET /api/users`, `PATCH /api/users/:id/status` | Admin | Manage/suspend accounts |
| **Companies** | `GET /api/companies`, `GET /api/companies/:id` | Public | List & inspect companies |
| **Companies** | `POST /api/companies`, `PUT /api/companies/:id` | Auth / Vendor | Create/update company & upload logo |
| **Companies** | `PATCH /api/companies/:id/verify` | Admin | Approve/reject company verification |
| **Companies** | `POST /api/companies/:id/reviews` | Customer | Post interview review |
| **Jobs** | `GET /api/jobs`, `GET /api/jobs/:id` | Public | Search, filter, sort & job details |
| **Jobs** | `POST /api/jobs`, `PUT/DELETE /api/jobs/:id` | Vendor | Create, update, close, delete job |
| **Jobs** | `PATCH /api/jobs/:id/moderate`, `POST /api/jobs/:id/save` | Admin / Customer | Moderate jobs & save jobs |
| **Applications** | `POST /api/applications`, `GET /api/applications`, `GET /api/applications/:id` | Customer / Vendor | Apply, attach resume/cover letter, track timeline |
| **Applications** | `PATCH /api/applications/:id/status` | Vendor / Admin | Advance hiring stage |
| **Resumes** | `POST /api/resume/upload`, `POST /api/resume/video` | Customer | Upload CV & 60s video intro |
| **Resumes** | `GET /api/resume/:id`, `GET /api/resume/:id/download` | Owner / Hiring Emp | Preview & download CV |
| **Resumes** | `GET /api/resume/portfolio/:slug` | Public | Public resume portfolio |
| **ATS** | `POST /api/ats/analyze`, `GET /api/ats/rank/:jobId` | Public / Vendor | Score CV (0–100) & rank applicants |
| **Interviews** | `GET / POST /api/interviews`, `PUT / DELETE /api/interviews/:id` | Vendor / Customer | Schedule, reschedule, cancel interviews |
| **Notifications** | `GET /api/notifications`, `POST /api/notifications/send`, `PATCH /api/notifications/read-all` | Auth / Admin | Application & interview alerts (in-app + email previews) |
| **Recommendations** | `GET /api/recommendations/jobs`, `GET /api/recommendations/skills`, `POST /api/recommendations/interview/*` | Auth | Role matches, career roadmap & mock interviews |
| **Analytics** | `GET /api/analytics/employer`, `GET /api/analytics/admin` | Vendor / Admin | Employer funnel & Admin growth/industry analytics |

---

## 6. Local Setup & Environment Variables

1. **Configure Environment Files (never commit `.env`):**
   ```powershell
   copy backend\.env.example backend\.env
   copy frontend\.env.example frontend\.env
   ```
   Set `JWT_SECRET`, `DATABASE_URL`, and optional `OWNER_ADMIN_EMAIL` / `OWNER_ADMIN_PASSWORD` in `backend/.env`.

2. **Install & Start Backend (`http://localhost:5000`):**
   ```powershell
   cd backend
   npm install
   npx prisma generate
   npx prisma db push
   npm run seed
   npm run dev
   ```

3. **Install & Start Frontend (`http://localhost:5173`):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

---

## 7. Testing & Postman Verification

- **Automated Backend Smoke Tests:**
  ```powershell
  cd backend
  npm test
  ```
  Verifies `/api/health`, `/api/jobs`, registration validation (`400`), unauthorized guard (`401`), role-based access (`403`), Employer Job CRUD (`POST`/`PUT`/`DELETE`), and ATS scoring.
- **Postman Collection:** Import [`backend/docs/TalentBridge.postman_collection.json`](backend/docs/TalentBridge.postman_collection.json) into Postman and point `{{baseUrl}}` to `http://localhost:5000` or `https://talentbridge-job-recruitment.vercel.app`.

---

## 8. Security & Academic Integrity Note

- All secrets (`JWT_SECRET`, `OWNER_ADMIN_EMAIL`, `OWNER_ADMIN_PASSWORD`) are loaded from environment variables (`.env` locally and encrypted Vercel Environment Variables in production) and excluded from version control via `.gitignore`.
- Sample capstone demo accounts (`salome@talentbridge.dev`, `employer@technova.io`) exist solely for classroom demonstration.

## Acknowledgments

Built with React, Vite, Tailwind CSS v4, Lucide Icons, Node.js, Express, Prisma ORM, `bcryptjs`, `jsonwebtoken`, and `multer`.
