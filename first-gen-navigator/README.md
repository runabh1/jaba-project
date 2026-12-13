# First Gen Navigator

A free, unbiased post-exam counselling and college-prediction platform built for first-generation Indian students — replacing expensive career counsellors with transparent cutoff data, net-cost affordability, and end-to-end counselling tools.

## Architecture

```mermaid
flowchart LR
  UI["Browser UI (HTML/CSS/JS)"] --> API["Node.js + Express API (proxy-server.js)"]
  API --> JAVA["Java CollegePredictor (CollegePredictor.java)"]
  JAVA --> CSV["Open-Source JoSAA Cutoffs (2020-6.csv) + Private/NEET/CUET"]
  API --> NEON["Neon PostgreSQL (Users, Profiles, Docs, Progress)"]
```

## Key Features

- **Unified Multi-Exam Predictor (Java)**: Supports **JEE Main** (NITs, IIITs, GFTIs + 33 Private/State colleges), **JEE Advanced** (IITs), **NEET UG** (Medical), and **CUET UG** (Central Universities).
- **True Net-Cost & ROI Payback**: Calculates `Tuition + Hostel - Scholarships (NSP, e-Kalyan, Ishan Uday, TFW)` and estimates 4-year payback period.
- **Post-Exam Counselling Toolkit**:
  - Auto **Dream → Realistic → Safe** Choice-Filling Order + **CSV Export**
  - **Freeze / Float / Slide** Round Advisor
  - **TFW & PM-Vidyalaxmi Education Loan** Planner
  - **One-Click Printable PDF Counselling Report**
- **Neon PostgreSQL Persistence**: Built-in `scrypt` + HMAC JWT authentication and persistent student profiles, document status, and admission progress.

## Quick Start

```powershell
# 1. Compile the Java predictor
javac java-predictor\CollegePredictor.java

# 2. Install Node dependencies and start the server
cd first-gen-navigator
npm install
node scraper/proxy-server.js
```

Open `http://localhost:3001`.
