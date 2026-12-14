# First Gen Navigator

> **A free, unbiased, AI-powered post-exam counselling & college-prediction platform for first-generation Indian students** — replacing ₹50,000–₹2,00,000 private career counsellors with transparent cutoff data, true net-cost affordability, and bilingual voice guidance.

---

## Problem Statement

Every year, lakhs of first-generation Indian students clear **JEE Main, JEE Advanced, NEET UG, or CUET UG** and then get overwhelmed by complex counselling portals (JoSAA, CSAB, MCC, GGSIPU, CUET):
- **Paid career counsellors** charge ₹50,000–₹2,00,000+.
- **Ad-driven college directories** push sponsored rankings and spam students with lead-gen calls.
- **Hidden costs & scholarship confusion** cause families to miss Tuition Fee Waivers (TFW), NSP, e-Kalyan, and Ishan Uday grants.

**First Gen Navigator** solves this end-to-end in one free, zero-spam platform.

---

## System Architecture

```mermaid
flowchart LR
  UI["Browser UI (HTML/CSS/JS + Web Speech API)"] --> API["Node.js + Express API (proxy-server.js)"]
  API --> JAVA["Java CollegePredictor (CollegePredictor.java)"]
  API --> FALLBACK["Node.js JoSAA Fallback (for Render)"]
  JAVA --> CSV["Open-Source JoSAA Cutoffs (2020-6.csv)"]
  API --> NEON["Neon PostgreSQL (Users, Profiles, Docs, Progress, Colleges)"]
  API --> GEMINI["Google Gemini AI (gemini-3.5-flash-lite · Hindi + English)"]
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Vanilla HTML5, CSS3 (Editorial Academic Design), JavaScript (ES6+), Web Speech API (`hi-IN` / `en-IN`), `Tesseract.js`, `pdf.js` |
| **Prediction Engine** | **Java** (`CollegePredictor.java`) + automatic **Node.js** fallback for cloud hosting |
| **Backend API** | Node.js 22, Express 5 (`first-gen-navigator/scraper/proxy-server.js`) |
| **Database & Auth** | **Neon PostgreSQL** (`pg`), `scrypt` password hashing, HMAC-SHA256 JWT sessions |
| **AI Assistant** | **Google Gemini** (`@google/genai`, `gemini-3.5-flash-lite`) |
| **Dataset** | Open-source JoSAA Round 6 cutoffs (`seshaljain/josaa-scrape`) + Pan-India & Northeast Private/NEET/CUET colleges |

---

## Complete Feature Breakdown

### 1. 10-Second Rank Reality Check (No Login Required)
- Visitors land directly on a full-screen **Rank Reality Check** (`POST /api/quick-check`).
- Enter any JEE Rank or Percentile + Category to immediately see how many colleges you unlock and your best match — before ever seeing a sign-up wall.
- **Hindi-First Voice Landing**: Click **"Bol ke poochho: meri rank pe kya milega?"** to speak your rank in Hindi (`hi-IN`).
- **Shareable Wrapped Card**: Generates a Spotify-Wrapped-style card (*"My rank could land me in NIT Silchar CSE..."*) with one-click **Copy / Share** for WhatsApp & Instagram.
- **Conversion Hook**: Clicking **"Secure Your Future with One Single Click →"** reveals the Sign-Up / Sign-In gate.

### 2. Unified Multi-Exam College Predictor
- **JEE Main**: Predicts NITs, IIITs, and GFTIs from JoSAA Round 6 cutoffs plus **50+ Private & State Engineering Colleges** (BITS, VIT, SRM, Manipal, Thapar, RVCE, COEP, VJTI, MAIT, MSIT, **SMIT Sikkim, AEC Guwahati, NERIST, Tezpur University, Assam Don Bosco**, etc.).
- **JEE Advanced**: Predicts IITs using rank.
- **NEET UG**: Predicts Government & Deemed Medical Colleges (AIIMS, JIPMER, MAMC, KGMU, **NEIGRIHMS Shillong, RIMS Imphal, Gauhati Medical College, Assam Medical College**, CMC Vellore, etc.).
- **CUET UG**: Predicts Central & Northeast Universities (DU, BHU, JNU, Jamia, **NEHU Shillong, Tezpur University, Assam University, Manipur/Mizoram/Tripura/Sikkim Universities**).
- **Smart Tiering**: Classifies every match into **Dream**, **Realistic**, and **Safe** tiers.

### 3. True Net-Cost, Scholarships & ROI Payback
- Calculates `Annual Tuition + Hostel - Applicable Scholarships` (**NSP Post-Matric, e-Kalyan Jharkhand, Ishan Uday NER, Central Sector Scheme, TFW**).
- Estimates **4-Year Net Cost** vs. **Median Placement Package** to show **Payback Period (in years)**.

### 4. Post-Exam Counselling Toolkit
- **Auto Choice-Filling Order + CSV Export**: Ranks choices **Dream → Realistic → Safe** (`#1, #2, #3...`) with one-click CSV download.
- **Freeze / Float / Slide Advisor**: Interactive round-by-round seat acceptance guidance.
- **Education Loan & TFW Planner**: Checks **TFW** eligibility (`<= ₹8L` family income) and **PM-Vidyalaxmi / SBI Scholar** collateral-free loans.
- **Cutoff Time Machine**: Interactive year slider (`2017–2020`) showing historical JoSAA closing rank movement & **Seat Survival Odds**.
- **One-Click Printable PDF Report**: Generates a clean, printable summary of profile, TFW status, top 10 choices, and ROI.

### 5. Bilingual Gemini AI Counsellor (Voice + Text)
- Floating **AI Counsellor** widget powered by `gemini-3.5-flash-lite` (`POST /api/chat`).
- Understands & replies in **Hindi, English, and Hinglish**, speaks replies using native `hi-IN` / `en-IN` voices, and **auto-updates your profile** from natural language.

### 6. Document Vault & Counselling Rule Checker
- Client-side OCR with **PII masking** (Aadhaar/Bank details) and **counselling rule checks** (e.g., Income Certificate April 1 freshness, Central vs. State caste format).

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/quick-check` | Public | 10-second Rank Reality Check (no login) |
| `POST` | `/api/auth/signup` | Public | Create account in Neon PostgreSQL |
| `POST` | `/api/auth/login` | Public | Sign in and receive HMAC JWT |
| `GET` | `/api/colleges` | Bearer | Predict Dream/Realistic/Safe colleges (Java + Node fallback) |
| `GET` | `/api/colleges/db` | Bearer | Query colleges directly from Neon DB `colleges` table |
| `POST` | `/api/chat` | Bearer | Bilingual Gemini AI Counsellor + profile auto-fill |
| `GET/POST` | `/api/profile` | Bearer | Get or update student profile |
| `GET` | `/api/scholarships` | Bearer | Match eligible government & merit scholarships |
| `GET/POST` | `/api/documents` | Bearer | Document vault status & verification |

---

## Local Quick Start

```powershell
# 1. Compile the Java predictor
javac java-predictor\CollegePredictor.java

# 2. Configure environment variables in first-gen-navigator/.env
# DATABASE_URL=postgresql://...
# GEMINI_API_KEY=...

# 3. Install dependencies and start the server
cd first-gen-navigator
npm install
node scraper/proxy-server.js
```

Open `http://localhost:3001`.

---

## Deploying on Render

1. Create a **Web Service** from `https://github.com/runabh1/jaba-project`.
2. **Root Directory**: `first-gen-navigator`
3. **Build Command**: `npm install`
4. **Start Command**: `node scraper/proxy-server.js`
5. **Environment Variables**: `DATABASE_URL`, `GEMINI_API_KEY`

---

## 3-Minute Mini-Project Presentation Script & Viva Q&A

### 1. Problem Statement (30 sec)
> "Every year, lakhs of first-generation students clear JEE, NEET, or CUET, and then get lost in counselling. Private career counsellors charge ₹50,000 to ₹2,00,000, while ad-driven websites push paid college rankings. We built **First Gen Navigator** — a free, unbiased, end-to-end post-exam counselling platform."

### 2. Tech Stack & Architecture (30 sec)
> "Our architecture combines **Java** (`CollegePredictor.java`) for the JoSAA & multi-exam prediction engine, **Node.js & Express** as the API gateway (with an automatic Node.js fallback for Render), **Neon PostgreSQL** for authentication and persistent profiles/colleges, and **Google Gemini** for a bilingual Hindi/English voice-enabled AI counsellor."

### 3. Live Demo Flow (90 sec)
1. **10-Second Rank Reality Check**: "On the landing page, any student can enter their rank or speak in Hindi (*'Bol ke poochho'*) with zero login, get an instant **Wrapped Card**, and click **Secure Your Future** to sign up."
2. **Multi-Exam Predictions & Net Cost**: "Inside, our Java engine classifies NITs, IIITs, GFTIs, and 50+ private/Northeast colleges into **Dream, Realistic, and Safe** tiers, showing true out-of-pocket cost after scholarships."
3. **Counselling Toolkit**: "The **Counselling Toolkit** generates an ordered **Dream → Realistic → Safe** choice-filling list with **CSV export**, a **Freeze/Float/Slide** advisor, **Cutoff Time Machine**, **TFW & Loan** planner, and a **one-click PDF report**."
4. **Bilingual Voice AI Counsellor**: "Students can click **AI Counsellor**, speak in Hindi or English using the **Mic**, and the bot replies in natural Hindi/English while auto-updating their profile."

### 4. Common Viva Questions
- **Q: Why use both Java and Node.js?**
  *A: Java handles fast, strongly-typed CSV parsing and rank classification (`CollegePredictor.java`), while Node.js/Express serves the REST API, Neon PostgreSQL, and Gemini AI — with a Node.js fallback so it deploys seamlessly on Render.*
- **Q: How is this different from Collegedunia or Shiksha?**
  *A: Those are ad-driven directories. First Gen Navigator has zero paid rankings, calculates true net cost after scholarships, and executes post-exam counselling (choice-filling CSV, Freeze/Float/Slide, document rules, PDF report).*
