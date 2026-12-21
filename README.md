# 🎓 SOEIT Student Achievement & Management Portal
### *Unified Digital Registry for Arka Jain University*

[![Live Site](https://img.shields.io/badge/Live-soeit--acheivement--portal.vercel.app-002147?style=for-the-badge&logo=vercel&logoColor=white)](https://soeit-acheivement-portal.vercel.app/)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-002147?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-v5.2-90c53f?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-v7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-3D%20Manual-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Kotlin](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)](https://developer.android.com/compose)
[![Turso](https://img.shields.io/badge/Database-LibSQL%2FTurso-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://turso.tech/)
[![License](https://img.shields.io/badge/License-ISC-green?style=for-the-badge)](LICENSE)

---

## 🏛️ Project Overview

The **SOEIT Achievement Portal** is a centralized full-stack achievement, compliance, and verification platform for the **School of Engineering & IT (SOEIT)** at **Arka Jain University, Jamshedpur**.

It implements the university's **100 Activity-Point graduation guidelines** across all **10 official activity segments** and **38 numbered activity entries** (Sections A & B), provides faculty verification with atomic audit trails, and stores uploaded proof documents directly as BLOBs in Turso/LibSQL for zero data loss on ephemeral cloud hosts.

**Live Portal:** https://soeit-acheivement-portal.vercel.app/  
**Backend API:** https://soeit-acheivement-portal-backend.vercel.app/

---

## 📸 Platform Preview

### 🖥️ Web Interface
<p align="center">
  <img src="Screenshots/Home%20Pages/Landing%20Page%201.1.png" width="800" alt="Landing Page">
</p>

| ![Student Dashboard](Screenshots/Student%20Module/Student%20Dashboard%20Page.png) | ![Faculty Dashboard](Screenshots/Faculty%20Module/Faculty%20Dashboard.png) |
| :---: | :---: |
| **Student Achievement Dashboard** | **Faculty Oversight Panel** |

| ![Public Portfolio](Screenshots/Home%20Pages/Public%20Portfolio%20Page.png) | ![Admin Dashboard](Screenshots/Admin%20Module/Admin%20Dashboard%20Page.png) |
| :---: | :---: |
| **Shareable Student Portfolio** | **Administrative Control Center** |

<details>
<summary><b>🖼️ View More Screenshots</b></summary>

#### Home & Auth
| ![SOEIT Gazette](Screenshots/Home%20Pages/Landing%20Page%201.2%20SOEIT%20GAZETTE.png) | ![Achievement Badges](Screenshots/Home%20Pages/Landing%20Page%201.4%20Achievement%20Badges.png) |
| :---: | :---: |
| **The SOEIT Gazette** | **Achievement Badges** |
| ![Login](Screenshots/Home%20Pages/Login%20Page.png) | ![Faculty Registration](Screenshots/Home%20Pages/Faculty%20Registration%20Page.png) |
| **Login (official AJU logo)** | **Faculty Registration (admin approval)** |

- [Landing Page: Global Tech Ecosystem](Screenshots/Home%20Pages/Landing%20Page%201.3%20Global%20Systems.png)
- [Landing Page on Mobile](Screenshots/Home%20Pages/Mobile%20Landing%20Page.png)
- [About](Screenshots/Home%20Pages/About%20Page.png)
- [Our Features](Screenshots/Home%20Pages/Our%20Features.png)
- [How It Works](Screenshots/Home%20Pages/How%20%20Project%20Works.png)
- [Contact](Screenshots/Home%20Pages/Contact%20Page.png)
- [Support](Screenshots/Home%20Pages/Support%20Page.png)
- [Student Registration](Screenshots/Home%20Pages/Student%20Registration%20Page.png)
- [Admin Login](Screenshots/Home%20Pages/Admin%20Login%20Page.png)

#### Student Features
- [Course Registry](Screenshots/Student%20Module/Course%20Registry%20Page.png)
- [Internship Opportunities](Screenshots/Student%20Module/Internship%20Opportunities%20Page.png)
- [Live Hackathons](Screenshots/Student%20Module/Live%20Hackathons%20Page.png)
- [Upload Achievement](Screenshots/Student%20Module/Upload%20Achievement%20Page.png)

#### Faculty & Admin
- [Reports & Analysis](Screenshots/Faculty%20Module/Reports%20%26%20Analayis%20Page.png)
- [Verify Achievements](Screenshots/Faculty%20Module/Verify%20Students%20Achievements%20Page.png)
- [Faculty Management](Screenshots/Admin%20Module/Faculty%20Management%20Page.png)
</details>

---

## 🏗️ Technical Architecture

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Web** | React 19.2 + Vite 7.3 + React Router 7 | Student, Faculty, Admin & Public SPA with prerendered SEO |
| **3D Experience** | Three.js + GSAP (+ CSS 3D fallback) | Interactive 3D hardcover Student & Faculty Manuals |
| **Backend API** | Node.js + Express 5.2 | Stateless REST API with JWT authentication & RBAC |
| **Mobile App** | Kotlin + Jetpack Compose (Material 3) | Native Android app sharing the same API & database |
| **Database** | Turso / LibSQL (`@libsql/client`) | Cloud SQLite with atomic batches & BLOB media storage |
| **Email** | Brevo API | Transactional OTP, password reset & verification notices |
| **File Handling** | Multer (memory) + Magic-byte validation | Verified uploads stored directly in the database |
| **Exports** | jsPDF, AutoTable, SheetJS (`xlsx`), `docx`, JSZip | PDF/DOCX resumes, Excel/PDF reports & certificate ZIPs |
| **Testing** | Node.js Test Runner (`node --test`) | 83 automated unit, scoring, security & integration tests |

### Architecture Highlights
- ✅ **Single Source of Truth for Activity Points** — `backend/src/utils/scoring.js` powers validation, calculation, compliance tracking, and `GET /api/achievements/guidelines`.
- ✅ **Atomic Verification & Audit Logs** — Approvals, rejections, and manual admin overrides execute inside `db.batch(..., 'write')` with before/after records in `verifications`.
- ✅ **Zero Data Loss Binary Storage** — Certificates and avatars are stored as BLOBs in Turso (safe for serverless/ephemeral hosting).
- ✅ **Viewer-Scoped Caching** — `node-cache` middleware keys responses by `${role}:${id}` and only caches HTTP `2xx` responses.
- ✅ **SEO & PWA Ready** — 11 prerendered public HTML pages, `sitemap.xml`, `robots.txt`, custom `404` page, service worker, and smart install banner.
- ✅ **CSP-Safe 3D Manuals** — Procedural `<canvas>` PBR book textures (no external image requests), lazy-loaded `Book3DCanvas` chunk, `prefers-reduced-motion` support, and automatic CSS 3D fallback.

---

## 👥 Roles & Access Control

| Role | Access Level | Responsibilities |
| :--- | :--- | :--- |
| **Student** | Learner | Submit achievements, track Section A & 100-pt progress, manage courses/projects/internships, opt in to shareable public portfolio. |
| **Faculty** | Overseer | Verify/reject submissions (mandatory rejection reason; cannot override official point rules), browse student directory, assign courses, post internships/notices/events. New faculty accounts require admin approval. |
| **Admin** | Manager | Full user & faculty approval management, audited manual point corrections (reason + cap validation), platform analytics, reports & exports. |

---

## 📊 Official Activity-Point Compliance

Implemented in [`backend/src/utils/scoring.js`](backend/src/utils/scoring.js) and exposed via `GET /api/achievements/guidelines`:

- **Total Graduation Requirement:** Minimum **100 activity points** (pass/fail credit, excluded from CGPA).
- **Year-Wise Milestone:** Minimum **40 points** in Years 1 & 2 (July 1 Indian academic-year cycle); remaining points in Years 3 & 4.
- **No Artificial 100-Point Total Cap:** Legitimate earned points above 100 are preserved; caps apply only at the activity/category level.
- **Section A (Mandatory — tracked separately, 5 entries / 35 pts):**
  1. Communicative English Level 1 — 5 pts
  2. Communicative English Level 2 — 5 pts
  3. Basic Hardware Lab — 5 pts
  4. Simulation Software (min 10 hrs) — 5 pts
  5. Skill Development Program (min 30 hrs) — 15 pts
- **Section B (All 33 entries, Sl No 6–38):**
  - National Initiatives (NSS/NCC: base 60, max 80)
  - Sports & Games (level-based + prize bonuses)
  - Cultural Activities (Music, Performing Arts, Literary Arts)
  - Leadership & Management (role-based allocations)
  - Professional Self Initiatives (Sl No 16–26: Tech Fests, MOOCs, Foreign Language, Societies, IIT/NIT Conferences, Papers/Posters, Internships, Visits)
  - Entrepreneurship & Innovation (Sl No 27–37)
  - Community Outreach Activities (1 week: 10 pts, 2 weeks: 20 pts, max 60)

See [ACTIVITY_POINTS_COMPLIANCE.md](ACTIVITY_POINTS_COMPLIANCE.md) for the complete 38-entry verification matrix.

---

## ✨ Platform Features

### 🌐 Web Application (`frontend/`)
- **Students:** Compliance dashboard (100-pt, Year 1–2 & Section A tracking), achievement upload with duplicate/duration checks, edit & resubmit rejected work, courses, projects, internships, hackathons, ATS-friendly PDF/DOCX resume generator, and opt-in public portfolio.
- **Faculty & Admin:** Verification queue with evidence preview, category filters aligned to all 10 official segments, student/faculty management, reports & PDF/Excel exports, bulk certificate ZIP downloads, notices, and events.
- **Interactive 3D Manuals (`/manual`):** Realistic deep-blue **Student Manual** and emerald-green **Faculty Manual** 3D hardcover books (Three.js + GSAP) that open into the full 12-page interactive flipbook reader, with a lightweight CSS 3D fallback.

### 📱 Android App (`soeit-app/`)
- Native **Kotlin + Jetpack Compose (Material 3)** app connected to the same live backend API.
- Full Student, Faculty, and Admin workflows including OTP registration, certificate upload, verification, leaderboard, and opt-in portfolio.
- **Student Dashboard Compliance Card:** Displays `Compliant` / `Points met` / `In progress` badge, remaining points to 100, Years 1–2 & 3–4 progress, and Section A mandatory progress (`/ 5`, `/ 35 pts`).

---

## 📂 Project Structure

```text
SOEIT-Acheivement-portal/
│
├── backend/                             # Express 5 + Turso (LibSQL) API
│   ├── scripts/
│   │   ├── recalculate-points.js        # Audit & atomically sync DB points to scoring.js
│   │   └── remap-legacy.js              # Legacy category/level remap helper
│   ├── src/
│   │   ├── config/db.js                 # Turso client, schema, indexes & migrations
│   │   ├── middleware/                  # auth, upload (magic-byte), errorHandler
│   │   ├── modules/                     # achievement, admin, auth, badge, course, event,
│   │   │                                # file, hackathon, internship, notice, notification,
│   │   │                                # project, user
│   │   └── utils/                       # scoring.js, security.js, cache.js, cron.js,
│   │                                    # sendEmail.js, syncEngine.js (SSRF-guarded)
│   ├── tests/
│   │   ├── unit.test.js                 # Security helper & SSRF tests
│   │   ├── scoring.test.js              # All 38 activity entries & compliance API tests
│   │   ├── api.test.js                  # Auth, CORS, IDOR, uploads & privacy tests
│   │   └── helpers.js                   # Isolated temp LibSQL test harness
│   └── server.js
│
├── frontend/                            # React 19 + Vite 7 Web App
│   ├── public/                          # Favicons, icons, og-image, robots.txt, sw.js
│   ├── scripts/prerender-seo.mjs        # Build-time SEO HTML + spa.html + sitemap.xml
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                  # Navbar, Footer, Seo, CookieConsent, InstallAppBanner
│   │   │   └── manual/                  # 3D Books: Book3DCanvas, bookTextures, ManualBookCard, Book3DFallback
│   │   ├── pages/                       # public (incl. NotFoundPage, UserManual), auth, student, faculty, admin
│   │   ├── seo/routes.js                # Single source of truth for meta titles/descriptions
│   │   ├── services/api.js              # Axios client (uses Vite dev proxy in development)
│   │   └── utils/                       # PDF & DOCX resume generators
│   ├── vercel.json                      # cleanUrls, /spa rewrite, strict CSP & HSTS headers
│   └── vite.config.js                   # Build config + /api & /uploads dev proxy
│
├── soeit-app/                           # Native Android app (Kotlin + Jetpack Compose)
│   └── app/src/main/java/com/soeitdeveloper/soeitapp/
│       ├── data/                        # Api.kt, Constants.kt, Models.kt, Repository.kt, Session.kt
│       └── ui/                          # Theme, components & role-based screens
│
└── Audit Reports/                       # Generated in project root
    ├── COMPLETE_AUDIT_REPORT.md
    ├── ACTIVITY_POINTS_COMPLIANCE.md
    ├── FIXES_IMPLEMENTED.md
    ├── TEST_REPORT.md
    └── PRODUCTION_READINESS.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **Turso Database** ([turso.tech](https://turso.tech/)) — only needed if running backend locally
- **Brevo API Key** ([brevo.com](https://app.brevo.com/)) — for OTP & email delivery
- **JDK 17+ & Android SDK** — only for building `soeit-app/`

### 1. Clone & Install
```bash
git clone https://github.com/RiteshKumar2e/SOEIT-portal.git
cd SOEIT-portal

cd backend && npm install
cd ../frontend && npm install
```

### 2. Run Frontend Locally (Connected to Deployed Backend — No CORS Errors)
The frontend dev server automatically proxies `/api` and `/uploads` to `https://soeit-acheivement-portal-backend.vercel.app` via `vite.config.js` and `src/services/api.js`, so you don't need to run a local backend just for frontend development:
```bash
cd frontend
npm run dev
# Opens at http://localhost:5173
```

### 3. Run Backend Locally (Optional)
Create `backend/.env` with `TURSO_URL`, `JWT_SECRET` (32+ chars), `CLIENT_URL`, `BREVO_API_KEY`, `FROM_EMAIL`, `FROM_NAME`, then:
```bash
cd backend
npm run dev
```

### 4. Run Automated Tests & Checks
```bash
# Backend: 83 unit, scoring, security & integration tests (isolated temp DB)
cd backend && npm test

# Reconcile existing DB achievement points against official rules
node scripts/recalculate-points.js          # Dry-run report
node scripts/recalculate-points.js --apply  # Apply atomically with audit log

# Frontend: lint & production build (includes SEO prerender + sitemap.xml)
cd ../frontend && npm run lint && npm run build
```

### 5. Build the Android App
```bash
cd soeit-app
./gradlew assembleRelease   # APK output: app/build/outputs/apk/release/
```

---

## 📡 Key API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API & Turso DB connectivity check (`200`/`503`) |
| `POST` | `/api/auth/register` | Public | Register student/faculty (sends 6-digit email OTP) |
| `POST` | `/api/auth/verify-otp` | Public | Verify OTP and create account (faculty awaits approval) |
| `POST` | `/api/auth/login` | Public | JWT sign-in (with account lockout protection) |
| `GET` | `/api/achievements/guidelines` | Public | Official 10 segments & 38-entry activity-point catalog |
| `POST` | `/api/achievements` | Student | Submit achievement (multipart proof files, duplicate & duration checks) |
| `GET` | `/api/achievements/stats` | Student | Total points, Year 1–2 / 3–4 split, remaining to 100 & Section A status |
| `GET` | `/api/achievements/portfolio/:userId` | Optional | Public portfolio (opt-in only; strips private contact details) |
| `GET` | `/api/admin/achievements/pending` | Faculty / Admin | Pending verification queue |
| `PUT` | `/api/admin/achievements/:id/verify` | Faculty / Admin | Atomic approve/reject (blocks duplicate approvals & faculty overrides) |
| `GET` | `/api/admin/reports` | Faculty / Admin | Aggregated analytics by category, level, department & top performers |
| `GET` | `/api/hackathons/upcoming` | Public | Open hackathons & competitions |
| `POST` | `/api/badges/calculate` | Faculty / Admin | Manual weekly badge calculation trigger |

---

## 🛡️ Security & Compliance
- **JWT (`HS256`) + RBAC** — Tampered / `alg: none` tokens rejected; password changes revoke prior sessions (`password_changed_at`).
- **Bcrypt (12 rounds)** — Strict password policy (8–128 chars, upper, lower, digit, symbol) enforced server-side.
- **Faculty Approval & Anti-Escalation** — Self-registration can never create an `admin`; faculty accounts stay inactive until admin approval.
- **Rate Limiting & Brute-Force Protection** — IP rate limits (`server.js`), per-account login lockout, and 5-attempt OTP expiry.
- **Upload Hardening** — Extension, MIME type, **and** magic-byte signature validation before storage; served with `X-Content-Type-Options: nosniff` and sandbox CSP headers.
- **Strict Headers & CORS** — Helmet CSP, HSTS (`max-age=63072000`), `Referrer-Policy`, `Permissions-Policy`, and production origin allowlist (no `localhost` in production).
- **SSRF Protection** — `syncEngine.js` blocks private/special IP addresses and non-allowlisted hosts.
- **SQL Injection Protection** — Parameterized prepared statements across LibSQL queries.

---

## 📑 Audit & QA Deliverables
- [COMPLETE_AUDIT_REPORT.md](COMPLETE_AUDIT_REPORT.md) — Architecture, functional, security, database & compliance findings.
- [ACTIVITY_POINTS_COMPLIANCE.md](ACTIVITY_POINTS_COMPLIANCE.md) — Complete 38-entry activity-point verification matrix.
- [FIXES_IMPLEMENTED.md](FIXES_IMPLEMENTED.md) — Root causes, modified files & regression verification.
- [TEST_REPORT.md](TEST_REPORT.md) — Automated test execution summary (**83/83 passing**).
- [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md) — Environment requirements, deployment readiness & remaining manual checks.

---

## 🆕 Recent Updates (December 2026)
- **3D Interactive User Manuals** — Replaced flat manual cards with realistic Three.js + GSAP hardcover books (Student blue / Faculty emerald) with procedural linen textures, lazy loading, mobile/iOS optimizations, and CSS 3D fallback.
- **Complete Production & Compliance Audit** — Rebuilt `scoring.js` as the single source of truth (all 10 segments, 38 entries, duration checks, word-boundary matching, uncapped totals), added atomic verification & audit logs, duplicate guards, July 1 year-wise calculation, and Section A tracking across Web & Android.
- **Reconciliation Script** — Added `backend/scripts/recalculate-points.js` to audit and sync existing DB records against official rules (30/31 matched; 1 legacy record flagged for review).
- **Vercel & Browser Fixes** — Fixed `/login` 404 under `cleanUrls: true` (`destination: "/spa"`), removed deprecated `interest-cohort=()` header, updated `InstallAppBanner.jsx`, replaced deprecated `THREE.Clock` with `performance.now()`, and routed local dev API calls through Vite's same-origin proxy.
- **Mobile & Checklist Polish** — Fixed mobile overflow in Profile `University Details`, upgraded custom `NotFoundPage.jsx`, aligned category filters to all 10 official segments, and added GitHub links for both authors in the footer.

---

## 📄 License & Credits

Licensed under the **ISC License**.

Built for the **School of Engineering & IT, Arka Jain University** by  
**[Ritesh Kumar](https://github.com/RiteshKumar2e)** & **[Gourav Kumar Pandey](https://github.com/Gouravkumarpandey)**

**Last Updated:** December 21, 2026
