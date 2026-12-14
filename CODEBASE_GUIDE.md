# First Gen Navigator — Complete Codebase Guide

This document explains **every folder, every file, and every end-to-end data flow** in the repository — from pre-login Rank Reality Check, authentication, and Neon PostgreSQL persistence, to Java/Node.js college prediction, Gemini AI voice chat, document OCR/storage, and PDF report generation.

---

## 1. Repository Structure (Every Folder & File)

### Root (`c:\Users\aruna\OneDrive\Desktop\first-gen-navigator\`)
- **`.gitignore`**: Excludes `.env`, `first-gen-navigator/.env`, `node_modules/`, `*.class`, and `.DS_Store` from Git so secrets and build artifacts are never pushed.
- **`README.md`**: Main project documentation (Problem Statement, Mermaid Architecture Diagram, Feature Breakdown, API Reference, Local & Render Setup, 3-Minute Presentation Script, and Viva Q&A).
- **`CODEBASE_GUIDE.md`**: This complete file-by-file and flow-by-flow guide.

### `java-predictor/`
- **`CollegePredictor.java`**:
  - The core **Java prediction engine**.
  - Reads `predictor-data/data/2020-6.csv` (JoSAA Round 6 opening/closing ranks).
  - Accepts CLI arguments: `<jeePercentile> <category> <branch> <state> <annualBudget> <entranceExam> <examScore>`.
  - Converts JEE Main percentile to estimated CRL & category rank, filters **IITs** (`JEE_ADVANCED`), **NITs/IIITs/GFTIs + 50+ Private/Northeast colleges** (`JEE_MAIN`), **Medical colleges** (`NEET_UG`), or **Central Universities** (`CUET_UG`).
  - Classifies matches into `SAFE`, `REALISTIC`, and `DREAM` tiers and prints structured JSON to `stdout`.
- **`CollegePredictor.class`**: Compiled Java bytecode (excluded from Git via `.gitignore`, built locally with `javac java-predictor\CollegePredictor.java`).

### `predictor-data/`
- Cloned from the open-source `seshaljain/josaa-scrape` GitHub repository.
- **`data/2016-1.csv` … `data/2020-6.csv`**: Historical JoSAA opening & closing rank CSVs across IITs, NITs, IIITs, and GFTIs. `2020-6.csv` (Round 6) is the primary dataset used by `CollegePredictor.java`, `predictCollegesInNodeFallback()`, and `neon-db.js`.
- **`scraper.ipynb`**, **`README.md`**, **`LICENSE`**, **`_config.yml`**, **`.gitignore`**: Original dataset repo files.

### `first-gen-navigator/` (Main Web App & API)
- **`.env`** *(gitignored, local only)*: Stores `DATABASE_URL` (Neon PostgreSQL connection string) and `GEMINI_API_KEY`.
- **`.env.example`**: Template showing required environment variables.
- **`package.json` & `package-lock.json`**: Node.js ES Module (`"type": "module"`) manifest with `express`, `cors`, `dotenv`, `pg`, `@google/genai`, etc.
- **`render.yaml`**: Render deployment configuration.
- **`README.md`**: Copy of the root `README.md`.
- **`PROJECT_STATUS.txt`**, **`qr.jpg`**: Legacy project notes/assets.

#### `first-gen-navigator/scraper/` (Backend Server & Database)
- **`proxy-server.js`**:
  - The **Express 5 API server** (runs on `PORT` 3001 by default) and static file server for `web/`.
  - **Public routes**: `GET /api/health`, `POST /api/quick-check` (10-second Rank Reality Check), `POST /api/auth/signup`, `POST /api/auth/login`, `GET /favicon.ico`.
  - **Auth middleware (`app.use('/api', ...)`)**: Extracts `Authorization: Bearer <token>` and verifies it via `verifyToken()` in `neon-db.js`.
  - **Protected routes**:
    - `GET/POST /api/profile`: Reads/updates the student's in-memory + session profile.
    - `GET /api/colleges`: Calls `predictCollegesWithJava(req.student)` (which runs `CollegePredictor.java` via `execSync`, or automatically falls back to `predictCollegesInNodeFallback()` on Render where `java` is not installed).
    - `GET /api/colleges/db`: Queries the `colleges` table in Neon PostgreSQL by exam.
    - `GET /api/scholarships`: Matches eligible government & merit scholarships (NSP, e-Kalyan, Ishan Uday, Central Sector, TFW).
    - `GET /api/affordability`, `GET /api/deadlines`, `GET /api/roadmap`, `GET /api/alternatives`.
    - `GET/POST /api/documents`: Tracks uploaded/verified document statuses.
    - `GET/POST /api/db/profile`, `/api/db/documents`, `/api/db/progress`: Neon PostgreSQL persistence endpoints.
    - `POST /api/chat`: Calls Google Gemini (`gemini-3.5-flash-lite`) with the student's profile context and returns `{ reply, profileUpdates }`.
- **`neon-db.js`**:
  - Connects to **Neon PostgreSQL** via `pg.Pool` (with an automatic in-memory `Map` fallback if `DATABASE_URL` is not set).
  - Auto-creates 5 tables on startup: `fgn_users`, `student_profiles`, `student_documents`, `admission_progress`, and `colleges`.
  - Bulk-seeds `colleges` from `predictor-data/data/2020-6.csv` + Private/Northeast/NEET/CUET colleges on first run.
  - Handles `scrypt` password hashing and HMAC-SHA256 JWT signing/verification.

#### `first-gen-navigator/web/` (Frontend UI)
- **`index.html`**:
  - **Live Counselling Countdown Banner** (`#counsellingCountdownBanner`).
  - **10-Second Rank Reality Check** (`#rankRealityCheckSection`, visible before login) + **Wrapped Card** (`#shareableWrappedCard`) + **"Secure Your Future with One Single Click →"** (`#btnSecureFuture`).
  - **Auth Gate** (`#authGate`, hidden until `#btnSecureFuture` is clicked): Sign In / Create Account tabs.
  - **Main App Shell** (`#appShell`): Hero summary, Student Profile form, Application Error & Compliance Checker, College Matches (`All`, `Realistic`, `Dream`, `Safe` tabs), Scholarships, Deadlines, Document Vault, **Counselling Toolkit** (Auto Choice-Filling Order, Freeze/Float/Slide Advisor, Loan & TFW Planner, Cutoff Time Machine, Export CSV, Print PDF), Admission Progress Dashboard, and **AI Counsellor** floating chat widget (`#aiChatBox`).
- **`supabase-client.js`**:
  - **Neon Auth & DB Browser Adapter** (kept filename so `index.html` script tag stays intact; zero Supabase code).
  - Exposes `window.FGNAuth` (`signUp`, `signIn`, `signOut`, `getSession`, `getAccessToken` using `localStorage`) and `window.FGNDB` (`getProfile`, `upsertProfile`, `getDocuments`, `upsertDocument`, `getProgress`, `updateProgress` calling `/api/db/*`).
- **`app.js`**:
  - **State & API**: Global `state`, `apiFetch()` (attaches `Bearer` token), `loadAllData()`.
  - **Document OCR & Storage**: Uses `pdf.js` (`extractTextFromPDF`) and `Tesseract.js` for client-side OCR, classifies documents by keyword score (marking unrecognized images as `⚠️ Unverified / Needs Review`), masks Aadhaar/Bank PII, stores actual files locally in browser **`IndexedDB`** (`FGN_DocStorage`), and syncs verification status to `/api/documents` & `/api/db/documents`.
  - **Counselling Toolkit**: `getOrderedChoiceList()`, `renderCounsellingToolkit()`, `updateRoundAdvisor()`, `exportChoiceListCsv()`, `printCounsellingReport()` (opens printable PDF window), `estimateMedianPackage()`, `getRoiSummary()`.
  - **AI Counsellor & Voice**: `#aiChatForm` calls `POST /api/chat`, auto-fills `state.student` from `profileUpdates`, and speaks replies via `speechSynthesis` (`pickBestVoice()` selects native `hi-IN` or `en-IN` voices).
- **`styles.css` & `ui-refresh.css`**: Editorial academic styling, midnight-indigo hero gradient, elevated cards, and responsive layout.

#### `first-gen-navigator/src/com/firstgen/navigator/`
- Legacy standalone Java OOP model/service/server classes from the original template (not invoked by `proxy-server.js`; `java-predictor/CollegePredictor.java` is the active Java engine).

---

## 2. End-to-End Flows

1. **Pre-Login (10 Seconds)**: User enters rank/percentile (or speaks in Hindi via `hi-IN` Mic) → `POST /api/quick-check` → displays unlocked college count + Wrapped Card → user clicks **"Secure Your Future with One Single Click →"** → reveals `#authGate` on Create Account.
2. **Sign Up / Login**: `window.FGNAuth.signUp()` → `POST /api/auth/signup` → `neon-db.js` hashes password with `scrypt`, inserts into `fgn_users` in Neon PostgreSQL, returns HMAC JWT → stored in `localStorage`.
3. **College Prediction**: User updates profile → `POST /api/profile` & `/api/db/profile` → `GET /api/colleges` → `proxy-server.js` runs `CollegePredictor.java` (or `predictCollegesInNodeFallback` on Render) → strictly filters by `entranceExam` (`JEE_MAIN`, `JEE_ADVANCED`, `NEET_UG`, `CUET_UG`) → renders `Dream / Realistic / Safe` cards + Counselling Toolkit.
4. **Document Upload & PDF Report**: User uploads PDF/image → `pdf.js` / `Tesseract.js` extracts text → keyword classifier verifies or flags `Needs Review` → file saved in browser `IndexedDB`, status synced to Neon DB → **Print / Save PDF Report** generates a clean printable summary of profile, TFW status, top 10 choices, and ROI payback.
