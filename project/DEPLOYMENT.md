# Smart Campus ERP — Enterprise Architecture & Deployment Guide

## 1. System Architecture Overview

UniPulse Smart Campus is structured as a secure 3-tier enterprise full-stack ERP:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Tier 1: Client Application                      │
│   React 18 + TypeScript + Vite + Tailwind CSS (Midnight-Blue / Indigo)  │
│   • Authenticated Student, Faculty, and Administrator Portals          │
│   • Zero Exposure: NEVER holds GEMINI_API_KEY or SERVICE_ROLE_KEY      │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTPS / REST + Bearer JWT
┌──────────────────────────────────▼─────────────────────────────────────┐
│                   Tier 2: Dedicated Node.js API Server                  │
│                     Express + TypeScript (`server/`)                   │
│   • JWT Auth Verification & Role Guards (`requireAuth`, `requireRole`) │
│   • Business Logic, Attendance Deficit Alerts, Zod Request Validation │
│   • Google Gemini 2.0 Flash AI Server Proxy (`/api/v1/ai/...`)         │
│   • Cryptographic Payment Gateway Verification & Idempotency Ledger    │
│   • Authorized Storage Signed URL Generation                           │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Supabase Service / User Client
┌──────────────────────────────────▼─────────────────────────────────────┐
│                 Tier 3: Database, Identity & Private Vault             │
│                       Supabase PostgreSQL & Auth                       │
│   • Row Level Security (RLS) on all normalized tables                  │
│   • Trigger `protect_profile_role` preventing privilege escalation     │
│   • Private Storage Buckets: `submissions`, `resumes`, `documents`     │
│   • Immutable Audit Logs & Realtime Broadcast Channels                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```text
Smart Campus/
├── project/
│   ├── src/                         # Frontend React 18 Application
│   │   ├── components/
│   │   │   ├── views/               # Student, Faculty & Admin views
│   │   │   │   ├── AdminDashboard.tsx
│   │   │   │   ├── AdminUsersManagement.tsx
│   │   │   │   ├── StudentAttendance.tsx
│   │   │   │   ├── FacultyMarkAttendance.tsx
│   │   │   │   └── ...
│   │   │   ├── AIChatBot.tsx        # Campus Copilot (Server-Routed)
│   │   │   ├── AuthScreen.tsx       # Live Supabase Auth + Dev Demo Login
│   │   │   └── Sidebar.tsx          # Dynamic Role-based navigation
│   │   ├── context/                 # Auth, Data, Modal, Toast Contexts
│   │   ├── lib/
│   │   │   ├── api.ts               # Typed Express API Client
│   │   │   ├── ai.ts                # AI Services (Server Proxy)
│   │   │   └── supabase.ts          # Public Supabase Browser Client
│   │   └── types.ts                 # Enterprise TypeScript domain types
│   ├── server/                      # Dedicated Express API Backend
│   │   ├── src/
│   │   │   ├── config/env.ts        # Zod environment variable parser
│   │   │   ├── middleware/          # requireAuth, requireRole, errorHandler
│   │   │   ├── routes/              # Health, Attendance, Assignments, Fees, etc.
│   │   │   ├── services/            # Supabase, Gemini AI, Payment Ledger
│   │   │   ├── schemas/             # Zod DTO validation schemas
│   │   │   ├── app.ts               # Express configuration & Helmet
│   │   │   └── index.ts             # Server entrypoint
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── .env.example
│   ├── supabase/migrations/         # Re-runnable, idempotent SQL migrations
│   │   ├── 20260829011111_create_campus_erp_schema.sql
│   │   ├── 20260829011248_create_demo_auth_users.sql
│   │   ├── 20260829011317_seed_profiles_and_academic_data.sql
│   │   ├── 004_attendance_alerts.sql
│   │   ├── 005_submission_uploads.sql
│   │   ├── 006_complete_enterprise_erp_schema.sql
│   │   └── 007_seed_verified_relational_data.sql
│   ├── package.json                 # Monorepo development scripts
│   ├── .env.example
│   └── DEPLOYMENT.md
```

---

## 3. Database Migrations Setup

Apply migrations in sequence using the Supabase CLI or SQL Editor:

```bash
# Using Supabase CLI:
supabase db push

# Or apply files 001 through 007 sequentially in Supabase Studio SQL Editor:
# 1. 20260829011111_create_campus_erp_schema.sql  - Core profiles and RLS
# 2. 20260829011248_create_demo_auth_users.sql    - Deterministic auth users
# 3. 20260829011317_seed_profiles_and_academic_data.sql - Master profiles seed
# 4. 004_attendance_alerts.sql                   - Notifications table
# 5. 005_submission_uploads.sql                  - Private submissions storage
# 6. 006_complete_enterprise_erp_schema.sql       - Normalized relational modules & RLS
# 7. 007_seed_verified_relational_data.sql        - Verified catalog & term data
```

### Deterministic Seed Accounts

| Role | Email | Password | User ID (UUID) | Institutional ID |
|---|---|---|---|---|
| **Student** | `student@univ.edu` | `demo1234` | `a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead` | `2303A51526` |
| **Faculty** | `faculty@univ.edu` | `demo1234` | `cca512c3-53a1-4187-9f51-5366599d591c` | `FAC-902` |
| **Admin** | `admin@smartcampus.edu` | `demo1234` | `e0000000-0000-0000-0000-000000000001` | `ADM-001` |

---

## 4. Environment Variables Configuration

### Frontend (`project/.env`)

```env
# Public Supabase credentials (Safe for browser)
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# Dedicated Backend API Base URL
VITE_API_BASE_URL=http://localhost:4000/api/v1

# Development Mode Only Toggle
VITE_ALLOW_DEV_DEMO=true
```

### Backend Server (`project/server/.env`)

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Supabase Server Credentials (Server Only)
SUPABASE_URL=https://<your-project-id>.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Google Gemini API Key (Server Only - Never expose to browser)
GEMINI_API_KEY=AIzaSy...

# Payment Gateway Sandbox Secret Keys
PAYMENT_SANDBOX_SECRET=smart_campus_sandbox_secret_key_2026
PAYMENT_WEBHOOK_SECRET=smart_campus_webhook_secret_key_2026
```

---

## 5. Local Development Commands

```bash
# 1. Install dependencies
cd project
npm install
cd server
npm install
cd ..

# 2. Run backend API server (Terminal 1)
npm run server:dev
# Running on http://localhost:4000
# Health check: http://localhost:4000/api/health

# 3. Run frontend Vite application (Terminal 2)
npm run dev
# Running on http://localhost:5173

# 4. Build both frontend and backend
npm run build:all
```

---

## 6. Production Deployment Instructions

### A. Frontend Deployment (Vercel / Netlify / Cloudflare Pages)

1. Connect Git repository with root directory set to `project/`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_BASE_URL` (Points to production backend URL, e.g., `https://api.smartcampus.edu/api/v1`)
   - `VITE_ALLOW_DEV_DEMO=false`

### B. Backend Deployment (Render / Railway / Fly.io / AWS ECS)

1. Root directory: `project/server/`
2. Build command: `npm run build`
3. Start command: `npm run start`
4. Set environment variables in platform dashboard:
   - `PORT=4000` (or platform default)
   - `NODE_ENV=production`
   - `CORS_ORIGIN=https://smartcampus.edu`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
   - `PAYMENT_SANDBOX_SECRET`
   - `PAYMENT_WEBHOOK_SECRET`

### C. Supabase Storage Policies Verification

Verify that storage buckets have private access:
- `submissions`: `public = false` (access only through signed URLs via `/api/v1/submissions/:id/signed-url`)
- `resumes`: `public = false`
- `documents`: `public = false`

---

## 7. Security & Compliance Checklist

- [x] **No Secret Leakage:** `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly confined to `server/.env`.
- [x] **Strict RLS:** All permissive policies (`OR true`) removed; ownership- and role-based policies enforced on all tables.
- [x] **Anti-Privilege Escalation:** Database trigger `protect_profile_role` blocks unauthorized non-admin role promotion.
- [x] **Cryptographic Payments:** Sandbox payments verified with HMAC SHA-256 signatures before invoicing status updates.
- [x] **Audit Ledger:** Sensitive role changes and administrative modifications recorded in `audit_logs`.
- [x] **Type Safety:** 100% clean TypeScript build across frontend (`tsc`) and backend (`tsc`).
