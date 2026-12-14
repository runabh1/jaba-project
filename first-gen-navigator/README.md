# First Gen Navigator

A free, unbiased post-exam counselling and college-prediction platform built for first-generation Indian students — replacing expensive career counsellors with real cutoff data, net-cost affordability, and an AI counselling assistant.

## Architecture

```mermaid
flowchart LR
  UI["Browser UI (HTML/CSS/JS + Voice)"] --> API["Node.js + Express API (proxy-server.js)"]
  API --> JAVA["Java CollegePredictor (with Node.js Render fallback)"]
  JAVA --> CSV["JoSAA Cutoffs (2020-6.csv) + Private / NEET / CUET"]
  API --> NEON["Neon PostgreSQL (Users, Profiles, Docs, Progress)"]
  API --> GEMINI["Gemini AI Counsellor (Hindi + English)"]
```

## Key Features

- **Unified Multi-Exam Predictor**: Supports **JEE Main** (NITs, IIITs, GFTIs + 33 Private/State colleges), **JEE Advanced** (IITs), **NEET UG** (Medical), and **CUET UG** (Central Universities) — runs on Java locally and automatically falls back to Node.js on Render.
- **Bilingual Gemini AI Counsellor**: Floating chat assistant (`gemini-3.5-flash-lite`) supporting **Hindi, English, and Hinglish** with **voice input (Mic)** and **native `hi-IN` / `en-IN` speech output**, plus automatic profile updates.
- **True Net-Cost & ROI Payback**: Calculates `Tuition + Hostel - Scholarships (NSP, e-Kalyan, Ishan Uday, TFW)` and estimates 4-year payback period.
- **Post-Exam Counselling Toolkit**:
  - Auto **Dream → Realistic → Safe** Choice-Filling Order + **CSV Export**
  - **Freeze / Float / Slide** Round Advisor
  - **TFW & PM-Vidyalaxmi Education Loan** Planner
  - **One-Click Printable PDF Counselling Report**
- **Document Vault & Rule Checker**: Client-side OCR + PII masking + counselling rule/freshness checks.
- **Neon PostgreSQL Persistence**: Built-in `scrypt` + HMAC JWT authentication and persistent student profiles, document status, and admission progress.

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

## Deploying on Render

1. Create a **Web Service** from `https://github.com/runabh1/jaba-project`.
2. **Root Directory**: `first-gen-navigator`
3. **Build Command**: `npm install`
4. **Start Command**: `node scraper/proxy-server.js`
5. **Environment Variables**: `DATABASE_URL`, `GEMINI_API_KEY`


---

## Complete Feature Breakdown

1. **Unified Multi-Exam College Predictor (`java-predictor/CollegePredictor.java` + Node.js fallback)**
   - **JEE Main**: Predicts NITs, IIITs, and GFTIs from open-source JoSAA Round 6 cutoffs (`predictor-data/data/2020-6.csv`) plus **33 major Private & State Engineering Colleges** (BITS, VIT, SRM, Manipal, Thapar, RVCE, BMSCE, MSRIT, PES, COEP, VJTI, PICT, MAIT, MSIT, etc.).
   - **JEE Advanced**: Predicts IITs using rank.
   - **NEET UG**: Predicts Government & Deemed Medical Colleges (AIIMS, JIPMER, MAMC, KGMU, etc.) using NEET AIR.
   - **CUET UG**: Predicts Central Universities (DU, BHU, JNU, Jamia, etc.) using CUET score.
   - **Smart Tiering**: Classifies every match into **Dream**, **Realistic**, and **Safe** tiers.

2. **Net-Cost, Scholarships & ROI Payback**
   - Calculates `Annual Tuition + Hostel - Applicable Scholarships` (NSP Post-Matric, e-Kalyan, Ishan Uday, Central Sector Scheme, TFW).
   - Estimates **4-Year Net Cost** vs. **Median Placement Package** to show **Payback Period (in years)**.

3. **Post-Exam Counselling Toolkit**
   - **Auto Choice-Filling Order**: Ranks choices **Dream → Realistic → Safe** with one-click **CSV Export**.
   - **Freeze / Float / Slide Advisor**: Guides round-by-round seat acceptance decisions.
   - **Education Loan & TFW Planner**: Checks Tuition Fee Waiver eligibility (`<= ₹8L` income) and PM-Vidyalaxmi / SBI Scholar collateral-free loans.
   - **Printable PDF Counselling Report**: One-click clean report with profile, TFW status, top 10 choices, and ROI.

4. **Bilingual Gemini AI Counsellor (Voice + Text)**
   - Powered by `gemini-3.5-flash-lite` (`POST /api/chat`).
   - Speaks & understands **Hindi, English, and Hinglish** with **Mic voice input** and **native `hi-IN` / `en-IN` speech output**.
   - Automatically extracts profile details from chat and updates predictions live.

5. **Document Vault & Rule Checker**
   - Client-side OCR (`Tesseract.js` / `pdf.js`) with **PII masking** (Aadhaar/Bank details) and **counselling rule checks** (e.g., Income Certificate April 1 freshness, Central vs. State caste format).

6. **Neon PostgreSQL Persistence & Auth**
   - Built-in `scrypt` password hashing and HMAC-signed JWT sessions (`fgn_users`, `student_profiles`, `student_documents`, `admission_progress`).

---

## Mini-Project Presentation Script (3 Minutes)

### 1. Problem Statement (30 sec)
> "Every year, lakhs of first-generation students clear JEE, NEET, or CUET, and then get lost in counselling. Private career counsellors charge ₹50,000 to ₹2,00,000, while ad-driven websites push paid college rankings and spam calls. We built **First Gen Navigator** — a free, unbiased, end-to-end post-exam counselling platform."

### 2. Tech Stack & Architecture (30 sec)
> "Our architecture combines **Java** for the core JoSAA & multi-exam prediction engine (`CollegePredictor.java` reading open-source JoSAA cutoff CSVs), **Node.js & Express** as the API gateway (with an automatic Node.js fallback for cloud hosting on Render), **Neon PostgreSQL** for user authentication and persistent student profiles, and **Google Gemini** for a bilingual Hindi/English voice-enabled AI counsellor."

### 3. Live Demo Flow (90 sec)
1. **Sign Up & Profile**: "We sign in (persisted in Neon DB) and enter a student profile — say, 85 percentile in JEE Main, OBC-NCL, Bihar, CSE, ₹3L family income."
2. **College Predictions & Net Cost**: "Instantly, our Java engine classifies NITs, IIITs, GFTIs, and 33 private colleges into **Dream, Realistic, and Safe** tiers, showing true out-of-pocket cost after scholarships."
3. **Counselling Toolkit**: "Next, the **Counselling Toolkit** generates an ordered **Dream → Realistic → Safe** choice-filling list with **CSV export**, a **Freeze/Float/Slide** round advisor, **TFW & Education Loan** eligibility, and a **one-click PDF report**."
4. **Bilingual Voice AI Counsellor**: "Finally, a student can click **AI Counsellor**, speak in Hindi or English using the **Mic**, and the bot replies in natural Hindi/English while auto-updating their profile."

### 4. Conclusion & Impact (30 sec)
> "First Gen Navigator replaces expensive counsellors with transparent data, net-cost clarity, and step-by-step execution — helping first-generation students make confident, debt-aware college decisions."
