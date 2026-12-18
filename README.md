# 🎓 SOEIT Student Achievement & Management Portal
### *Unified Digital Registry for Arka Jain University*

[![Node.js](https://img.shields.io/badge/Node.js-v18.x-002147?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-v5.2-90c53f?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-v7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Kotlin](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white)](https://developer.android.com/compose)
[![Turso](https://img.shields.io/badge/Database-LibSQL%2FTurso-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://turso.tech/)
[![License](https://img.shields.io/badge/License-ISC-green?style=for-the-badge)](LICENSE)

---

## 🏛️ Project Overview

The **SOEIT Achievement Portal** is a specialized management system designed for the **School of Engineering & IT (SOEIT)** at Arka Jain University. It streamlines the tracking of student milestones, professional achievements, and academic progress while providing faculty and administrators with tools for verification and analytics.

The system uses a **Bespoke Academic Design System** and is built to be resilient, storing all critical media (certificates/avatars) directly in the database to ensure zero data loss in cloud-hosted (ephemeral) environments.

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

The portal is built on a **full-stack modern architecture** (REVN Stack + native Android app in Kotlin) with **Turso/LibSQL** as the robust persistence layer.

### Core Stack Components:

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Web** | React 19.2 + Vite 7.3 | High-performance student/faculty/admin dashboard |
| **Backend API** | Node.js + Express 5.2 | RESTful API with JWT authentication & RBAC |
| **Mobile App** | Kotlin + Jetpack Compose (Material 3) | Native Android app on the same API and data as the website |
| **Database** | Turso/LibSQL | Cloud SQLite with BLOB support for binary media storage |
| **Security** | JWT + Google OAuth | Hybrid auth (Token-based + Social login) |
| **Email** | Brevo API | REST-based email service (transactional & broadcasting) |
| **File Handling** | Multer + BLOB Storage | Memory-efficient file uploads & direct DB binary storage |

### Architecture Highlights:
- ✅ **Stateless Backend** — Scales horizontally with JWT authentication.
- ✅ **Binary Storage** — All certificates/avatars stored as BLOBs in Turso (no filesystem dependencies).
- ✅ **Zero Data Loss** — Cloud-safe for ephemeral environments (Vercel, Render, Railway).
- ✅ **Hybrid Auth** — Traditional login + Google OAuth integration for seamless access.
- ✅ **Automated Scoring** — Intelligent point assignment based on achievement categories.
- ✅ **Real-time Synchronization** — Session-based auth with automatic timeout/logout.

---

## 👥 Roles & Access Control

| Role | Access Level | Responsibilities |
| :-- | :-- | :-- |
| **Student** | Learner | Submit achievements, manage internships/projects, track courses, view public portfolios. |
| **Faculty** | Overseer | Verify department achievements, browse scholar directory, broadcast notices. Faculty accounts need admin approval before first sign-in. |
| **Admin** | Manager | User management, faculty account approval, platform-wide analytics, data verification, system configuration. |

---

## ✨ Platform Features

### 🌐 Web Dashboard (React Frontend)
#### For Students
- 📜 **Achievement Registry** — Submit certificates with direct DB BLOB storage.
- 📄 **Resume Generator** — One-click 100% ATS-compliant DOCX/PDF resume exports.
- 🎯 **Portfolio Builder** — Shareable professional profiles. Opt-in: a portfolio stays private until the student makes it public.
- 🏆 **Gamified Leaderboard** — Weekly rankings based on verified achievement points.
- 📚 **Course Tracker** — Log courses, track progress, and upload completion certificates.
- 💼 **Internship Hub** — Browse postings, log industry experiences, and track applications.
- 🚀 **Hackathon Center** — Curated list of 90+ global hackathons with activity logging.

#### For Faculty
- ✅ **Verification Engine** — Streamlined workflow for approving/rejecting submissions.
- 📊 **Scholar Directory** — Advanced search (dept/sem/section) for student performance.
- 📢 **Notice Broadcasting** — Send institutional alerts directly to student dashboards.
- 📦 **Evidence Export** — Bulk download of student certificates for audits.

#### For Administrators
- 👥 **User Management** — Bulk account creation, role management, and audit trails.
- 📈 **Institutional Analytics** — System-wide performance metrics and trends.
- 🛡️ **System Security** — Audit logs, data purging, and platform configuration.

---

### 📱 Android App (Kotlin + Jetpack Compose)
- 🔄 **Same data as the website** — Talks to the same backend, so anything done in the app shows on the portal and the other way round.
- 🔐 **Sign-in and registration** — Email OTP verification, the same password rule as the website, and the faculty approval step.
- 🎓 **Students** — Dashboard with activity points, upload certificates (PDF, images, Word), edit and resubmit rejected work, courses, projects, internships, openings, hackathons, events, notices, leaderboard and an opt-in portfolio you can share.
- 🧑‍🏫 **Faculty** — Verify achievements with remarks, student directory, course assignments, internship postings, hackathon control, events, notices and reports.
- 🛡️ **Admins** — Everything faculty can do, plus approving new faculty accounts and activating, deactivating or removing users.
- 🎨 **Portal branding** — Official navy and gold, the AJU logo and Material 3 components.

---



## 🆕 Recent Updates

### December 2026
- 📱 **New Android App in Kotlin** — The Expo/React Native app is replaced by a native Kotlin app (Jetpack Compose, Material 3) covering every student, faculty and admin screen, on the same live data as the website.
- 🐞 **Portfolio visibility fix** — Turning off “Show on my portfolio” when uploading an achievement now really keeps it off the public portfolio.
- 🛡️ **Faculty Approval** — Faculty sign-ups now wait for admin approval before they can log in. The registration form explains this, asks for an Employee ID and uses a department dropdown.
- 🔑 **Password Rule** — Passwords need at least 8 characters (up to 128), checked in the browser and on the server.
- 🔒 **Opt-in Public Portfolios** — Portfolios are private until the student switches them on from the profile page. The dashboard shows a reminder, and contact details are never shown publicly.
- ✅ **Verification Details** — Every approved achievement shows who verified it, when, and links to the proof.
- 🏁 **Live Competitions** — The home page lists only open hackathons and competitions (`/api/hackathons/upcoming`), each linking to its official site.
- 🍪 **Cookie Choices** — The cookie banner now has Reject all, Customize and Accept all.
- 🧭 **One Navbar Everywhere** — All public pages share the same navbar and footer; the header stays solid while scrolling.
- 🏛️ **Official AJU Branding** — The Arka Jain University logo (WebP with PNG fallback) on all sign-in pages, navy brand colours instead of maroon, and one consistent "SOEIT Portal" name.
- 📰 **SOEIT Gazette Refresh** — The Gazette now carries factual notes on how the portal works instead of anonymous quotes.
- 🗓️ **Clean Batch Data** — Batch is picked from a list and stored as `YYYY-YY` (e.g. `2022-26`); older `2022-2026` values are converted automatically.
- 📞 **Real Contact Details** — AJU helpline and SOEIT email as tappable links; the contact form opens your email app with the message ready.
- ⚡ **Cache Fix** — API responses are cached per viewer and only when successful, so one user's data can never be served to another.
- 👨‍💻 **Credits** — Footer credits for Ritesh Kumar & Gourav Kumar Pandey.

### June 2026
- 🔐 **Forgot-Password Fix** — Reset tokens are now saved with a targeted `saveResetToken()` update instead of a full-row `save()`, so a partially fetched user record can no longer overwrite other profile fields during a password reset request.

### April 2026
- 🏅 **Weekly Badge Engine** — Automated badge assignment (Platinum to Bronze) via `node-cron`.
- 📊 **Enhanced Analytics** — New faculty dashboard with real-time participation graphs.
- 📧 **Brevo Email Integration** — High-reliability transactional emails with custom brand templates.
- 🛡️ **Hybrid Authentication** — Integrated Google OAuth via Passport.js for faster student login.
- 🖼️ **Dynamic Hero Section** — Auto-rotating university campus imagery with premium transitions.
- 🏥 **DB Performance** — Optimized SQL indexes for sub-100ms lookups across 10k+ records.
---

## 📂 Project Structure

```
SOEIT-Achievement-Portal/
│
├── 📁 backend/                          # Express.js API Server
│   ├── src/
│   │   ├── config/                      # DB (Turso) & Passport config
│   │   ├── middleware/                  # Auth, Error, Upload guards
│   │   ├── modules/                     # Feature-based logic (Achievement, Badge, etc.)
│   │   └── utils/                       # Email, Scoring, Sync engines
│   └── server.js                        # Entry point
│
├── 📁 frontend/                         # React 19 + Vite Web App
│   ├── src/
│   │   ├── components/                  # Design System & UI Components
│   │   ├── pages/                       # Student, Faculty, Admin, Public views
│   │   ├── context/                     # Global Auth & State
│   │   └── utils/                       # Resume & PDF generators
│   └── vite.config.js                   # Build & Proxy config
│
└── 📱 soeit-app/                        # Native Android app (Kotlin + Jetpack Compose)
    ├── app/src/main/java/com/soeitdeveloper/soeitapp/
    │   ├── data/                        # API client, models, session
    │   └── ui/                          # Theme, components, screens, navigation
    └── gradle/libs.versions.toml        # Library versions
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **Turso Account** ([Sign up](https://turso.tech/))
- **Brevo API Key** ([Get Key](https://app.brevo.com/))
- **JDK 17+ and the Android SDK** (for the Android app)

### Installation

1. **Clone & Install:**
   ```bash
   git clone https://github.com/yourusername/SOEIT-portal.git
   cd SOEIT-portal
   # Install in each directory
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Environment Setup:**
   Create `.env` files in `backend/` and `frontend/` using the provided `.env.example` templates.

3. **Run Locally:**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   ```

4. **Build the Android app:**
   ```bash
   cd soeit-app
   ./gradlew assembleRelease   # APK in app/build/outputs/apk/release/
   ```
   The app uses the live API at `soeit-acheivement-portal-backend.vercel.app`. To point it elsewhere, change `HOST` in `app/src/main/java/com/soeitdeveloper/soeitapp/data/Api.kt`.

---

## 📡 API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Secure JWT Login |
| `POST` | `/api/achievement/submit` | Submit achievement (Multipart) |
| `GET` | `/api/achievement/pending` | [Faculty] Get pending items |
| `GET` | `/api/user/portfolio/:id` | Public Portfolio View |
| `GET` | `/api/hackathons/upcoming` | Open competitions for the home page (closed ones are filtered out) |
| `POST` | `/api/badge/generate` | Manual Badge Trigger (Admin) |

*Full documentation available at [docs/API_DOCS.md](docs/API_DOCS.md)*

---

## 🛡️ Security & Compliance
- **JWT + RBAC** — Fine-grained access control.
- **Bcrypt Hashing** — 12-round salt for passwords.
- **Password Policy** — At least 8 characters with upper case, lower case, a number and a symbol (checked on the server too).
- **Faculty Approval** — New faculty accounts stay inactive until an admin approves them; self-registration can never create an admin.
- **Private by Default** — Public portfolios are opt-in, and email and phone are never shown to visitors.
- **Helmet.js** — HTTP security headers.
- **SQL Injection Protection** — Prepared statements via LibSQL.
- **Input Sanitization** — Global middleware for request cleaning.

---

## 📄 License
This project is licensed under the **ISC License**.

---

**🎓 Designed & Engineered for the School of Engineering & IT**
*Arka Jain University — Pioneering Technical Education & Student Success*

**Last Updated:** June 15, 2026 | **Version:** 2.1.1
