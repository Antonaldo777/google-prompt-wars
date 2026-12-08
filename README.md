# CampusEdge

**An AI-powered placement-readiness and career-preparation platform for college students and campus placement cells.**

---

## Problem Statement

### Challenge Context
Campuses and industries present numerous opportunities for innovation, automation, and improvement. From simplifying student experiences and improving academic workflows to optimizing business operations, enhancing productivity, and enabling data-driven decisions, technology can solve challenges across both environments.

Within the **Campus Environment** (career development, placement preparation, and academic analytics), college students currently rely on fragmented tools for coding practice, aptitude tests, resumes, company research, and placement notices. As a result:
- Students often discover critical preparation and skill gaps **too late** in the placement cycle.
- They lack a clear, personalized roadmap from their **current skill level** to **placement-ready** for specific target roles and companies.
- College placement cells lack real-time, cohort-wide visibility into student readiness and department-level skill gaps.

---

## Solution Overview

**CampusEdge** unifies student preparation and institutional placement analytics into a single platform:

### Implemented MVP Features
1. **Student Onboarding & Resume Skill Extractor**
   - 4-step onboarding wizard capturing academic details (branch, year, CGPA), resume upload/paste, skills, project evidence (live links & quantified metrics), target role, and target companies.
2. **5-Pillar Readiness Score & Skill-Gap Engine**
   - Computes an overall Readiness Score (`0–100`) weighted across **Coding & Core CS (30%)**, **Aptitude & Logic (20%)**, **Project Evidence (20%)**, **Resume Quality (15%)**, and **Communication (15%)**.
   - Benchmarks student skills against target-role requirements to highlight matched vs. missing critical/recommended skills.
3. **AI-Generated 30-Day Preparation Plan**
   - Generates a personalized 30-day roadmap (4 weeks, daily tasks across coding, aptitude, communication, project polish, and resume updates) prioritized around missing skills and weakest readiness pillars.
4. **Aptitude & Coding Quiz Module with Performance Analytics**
   - Timed assessments across **Mixed Diagnostic**, **Coding & DSA**, and **Aptitude & Logic** tracks with instant grading, explanations, score history, and topic-level accuracy analytics.
5. **Placement Deadline & Eligibility Tracker**
   - Tracks campus drives with deadline countdowns, automatic CGPA eligibility checks, skill-match percentages, application status tracking, and custom drive creation.
6. **Placement-Cell Admin Dashboard**
   - Role-gated admin view displaying cohort KPIs, branch-wise readiness comparisons, top cohort-wide missing skills, a filterable student directory, detail modals, and CSV export.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **Authentication** | Firebase Authentication (Email/Password + Google Sign-In) |
| **Database** | Cloud Firestore with role-based Security Rules (`firestore.rules`) |
| **AI Integration** | Firebase AI Logic (`firebase/ai`) + Google Gemini (`gemini-2.5-flash`) |
| **Deployment** | Vercel (Frontend SPA) & Firebase Hosting (`firebase.json`) |

---

## Firebase & Google AI Integrations

- **Firebase Authentication (`src/components/AuthGate.tsx`)**: Handles student and placement-cell login via Email/Password and Google OAuth, plus a zero-config Local Demo Mode fallback when environment variables are not yet set.
- **Cloud Firestore (`src/services/firestoreService.ts`, `firestore.rules`)**:
  - Stores user roles (`users/{uid}`), student profiles and readiness summaries (`students/{uid}`), 30-day plans (`students/{uid}/meta/plan`), quiz attempts (`students/{uid}/quizAttempts`), drive applications (`students/{uid}/applications`), custom drives (`students/{uid}/customDrives`), and shared campus drives (`placement_drives`).
  - Secured with `firestore.rules` enforcing owner-only student access, admin-only cohort reads, schema/range validation, and client-side anti-escalation (self-signup locked to `role == 'student'`).
- **Google Gemini via Firebase AI Logic (`src/services/aiService.ts`)**:
  - Uses `getAI(app, { backend: new GoogleAIBackend() })` with `gemini-2.5-flash` and structured JSON output (`responseMimeType: 'application/json'`) for:
    - `aiExtractSkillsFromResume`: Parses resume text to detect technical skills, links, and quantified impact metrics.
    - `aiGenerate30DayPlan`: Generates a tailored 30-day `PrepDay[]` roadmap based on the student's target role, companies, and readiness gaps.
  - Automatically falls back to the deterministic local engine (`src/utils/engine.ts`) if Firebase AI Logic is unprovisioned or offline.

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Firebase Web App credentials from **Firebase Console → Project Settings → Your Apps**:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_GEMINI_MODEL=gemini-2.5-flash
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

---

## Deployment

### Option A: Vercel (Recommended for Frontend)
1. Push the repository to GitHub (`.env.local` is gitignored).
2. Import the project in [Vercel](https://vercel.com) (Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add all `VITE_FIREBASE_*` and `VITE_GEMINI_MODEL` variables under **Project Settings → Environment Variables**.
4. Deploy, then add your `*.vercel.app` domain to **Firebase Console → Authentication → Settings → Authorized domains**.

### Option B: Firebase Hosting & Firestore Rules
1. Deploy Firestore Security Rules (`firestore.rules`) and Hosting (`firebase.json`):
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest use --add
   npx -y firebase-tools@latest init ailogic
   npm run build
   npx -y firebase-tools@latest deploy --only hosting,firestore:rules
   ```
