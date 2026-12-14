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
