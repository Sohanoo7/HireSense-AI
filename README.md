<h1 align="center">HireSense AI</h1>
<p align="center"><b>Explainable talent intelligence for human-led hiring.</b><br/>Recruiter workspaces, resume parsing, candidate-to-role matching and structured interview guides.</p>
<p align="center">
  <a href="https://hiresense-ai-one.vercel.app/"><img alt="Hosted demo" src="https://img.shields.io/badge/Hosted_demo-6D28D9?style=flat-square&logo=vercel&logoColor=white"/></a>
  <a href="https://hiresense-ai-api-hix9.onrender.com/docs"><img alt="API docs" src="https://img.shields.io/badge/OpenAPI-009688?style=flat-square&logo=fastapi&logoColor=white"/></a>
  <a href="https://github.com/Sohanoo7/HireSense-AI/actions/workflows/quality.yml"><img alt="Quality checks" src="https://github.com/Sohanoo7/HireSense-AI/actions/workflows/quality.yml/badge.svg"/></a>
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react"/>
  <img alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white"/>
</p>

[Hosted portfolio demo](https://hiresense-ai-one.vercel.app/) · [OpenAPI documentation](https://hiresense-ai-api-hix9.onrender.com/docs) · [API health](https://hiresense-ai-api-hix9.onrender.com/health) · [Deployment guide](docs/DEPLOYMENT.md)

> **Demo only.** Use synthetic accounts and fictional resumes. The free Render API can sleep; its SQLite database is disposable and data may reset. Do not upload real candidate records or personal information. This application is a decision-support tool, not an automated hiring system.

![HireSense AI recruiter dashboard showing fictional candidates, open roles, three saved match results and average score](docs/screenshots/overview.png)

<sub>Actual application screenshot from an isolated test workspace. All displayed candidates, emails, jobs and metrics are synthetic fixtures, not user or customer data.</sub>

## Overview

Recruiters often manage resumes, role requirements, shortlists, and interview notes across unrelated tools. HireSense AI combines that workflow into a recruiter-owned workspace. It extracts searchable candidate information from uploaded documents, scores how resume evidence relates to a job description, explains matched and missing skills, and generates a structured interview guide.

The project separates the React interface from a FastAPI backend and includes a deterministic matching engine, a database migration history, ownership-scoped APIs, and optional Gemini inference. Its core workflows run without a paid AI key.

| Problem | Product capability |
|---|---|
| Resume information is scattered across files | Text extraction from PDF, DOCX and TXT; candidate directory with searchable extracted fields |
| Job descriptions are hard to compare consistently | Job profiles with explicit required skills and description |
| Unexplained rankings are hard to review | Reproducible TF-IDF/skill-coverage score, matched and missing skill evidence |
| Interview preparation takes time | Structured, role-relevant prompts and suggested evaluation cues |
| Multiple recruiters need separate workspaces | JWT authentication and server-side recruiter ownership checks |

## Product walkthrough

1. [Open HireSense AI](https://hiresense-ai-one.vercel.app/) and create an account using a unique fictional email and password. The backend may need a short cold-start wait.
2. Create a fictional job with department, location, description and required skills (e.g. Python, SQL, FastAPI).
3. Upload a synthetic text-based PDF, DOCX or TXT (maximum 10 MB), and inspect the extracted candidate record.
4. Open **AI Matching**, select a role, and run the comparison. Read the skill evidence and explanation rather than treating the numeric score as a hiring decision.
5. Use **Interview Studio** to select a candidate and role, generate a guide, and copy the questions.

### Application gallery

<table>
<tr><td width="50%"><img src="docs/screenshots/sign-in.png" alt="HireSense AI sign-in and welcome interface"/><br/><b>Authentication</b><br/><sub>Recruiter workspace sign-in.</sub></td><td width="50%"><img src="docs/screenshots/candidates.png" alt="Candidate directory displaying three fictional candidate records and extracted skills"/><br/><b>Candidate directory</b><br/><sub>Search parsed resumes and review candidate evidence.</sub></td></tr>
<tr><td colspan="2"><img src="docs/screenshots/jobs.png" alt="Job management screen with fictional engineering and analytics positions"/><br/><b>Job management</b><br/><sub>Role requirements and candidate matching entry points.</sub></td></tr>
</table>

![AI Matching screen comparing three synthetic candidates against Backend Engineer, with scores and matched and missing skills](docs/screenshots/matching.png)

**Explainable matching.** The result shows each fictional candidate's score, matched skills, missed requirements, and a warning that scores are only advisory.

![Interview Studio showing candidate and job selection and structured example question prompts](docs/screenshots/interview-studio.png)

**Interview Studio.** A structured example guide with questions and evaluation cues generated without an external AI key.

All six images were captured from the running application in an isolated SQLite workspace, using Playwright and synthetic resumes. See the [successful screenshot workflow](https://github.com/Sohanoo7/HireSense-AI/actions/runs/52951239716) and [capture script](frontend/scripts/capture-screenshots.mjs) to reproduce them; no production data was accessed.

## Core workspaces

| Screen | Capabilities |
|---|---|
| Overview | Candidate pool, active roles, saved match count and average score; recent candidates and quick actions |
| Candidates | Upload, parse, search, list and delete records with extracted skills and resume metadata |
| Jobs | Create and manage positions, define required skills, launch a comparison |
| AI Matching | Rank candidates against a selected job, show matched/missing skills and explanations |
| Interview Studio | Generate questions and evaluation cues using candidate evidence and role requirements |

## Architecture

```mermaid
flowchart LR
  R[Recruiter] --> F[React Vite frontend]
  F -->|HTTPS, JSON, JWT| A[FastAPI]
  A --> G[Auth and owner checks]
  G --> DB[(SQLAlchemy / SQLite or PostgreSQL)]
  G --> P[Resume extraction and parsing]
  G --> M[TF-IDF and skill matching]
  G --> I[Interview guide]
  I -. Optional .-> AI[Gemini API]
  P --> DB
  M --> DB
```

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite, CSS/Tailwind tooling, Axios, Lucide | Responsive recruiter dashboard, authenticated API requests, workflow UI |
| API | Python 3.12, FastAPI, Pydantic | Validated requests, REST endpoints, OpenAPI, error responses |
| Data | SQLAlchemy, Alembic, SQLite / PostgreSQL | Recruiter-scoped relational records and repeatable migrations |
| Documents | PyMuPDF, python-docx, regex | PDF/DOCX/TXT text extraction and heuristic contact/skill parsing |
| Matching | scikit-learn | TF-IDF vectors, cosine similarity, explicit skill coverage |
| AI | Optional Gemini | Resume analysis and interview guidance with deterministic fallback |
| Hosting / QA | Vercel, Render, GitHub Actions, Pytest | Frontend/API deployment, automated checks and screenshot reproduction |

### Data model

```mermaid
erDiagram
  USER ||--o{ CANDIDATE : owns
  USER ||--o{ JOB : owns
  CANDIDATE ||--o{ MATCH_RESULT : compared
  JOB ||--o{ MATCH_RESULT : receives
```

See [SQLAlchemy models](backend/app/models/models.py) and [Alembic migrations](backend/migrations/versions) for the exact schema.

### Candidate matching and explainability

```mermaid
flowchart TD
    A[PDF / DOCX / TXT] --> B[Extract text and parse skills]
    B --> C[Save recruiter-owned candidate]
    D[Role description and required skills] --> E[Evaluate candidate]
    C --> E
    E --> F[TF-IDF cosine similarity]
    E --> G[Required-skill coverage]
    F --> H[Weighted match score]
    G --> H
    H --> I[Rank and save comparisons]
    I --> J[Explain matched / missing skills]
```

The matching engine computes a **55% text-relevance + 45% required-skill coverage** score:

- Text relevance = cosine similarity between TF-IDF vectors from the resume and role description.
- Skill coverage = matched listed requirements divided by all listed requirements.
- With no explicit requirements, the score uses text similarity alone.
- Results are normalized to a 0–100 range, rounded to one decimal place, saved and sorted. The ranked results include a matched skill list, missing skills and an explanation.

For example, **0.60 text similarity** and **3 of 4 required skills** give 55 × 0.60 + 45 × 0.75 = 66.75, rendered as approximately **66.8%**. This is an illustrative calculation, not model accuracy or a production benchmark.

The text extractor supports documents containing machine-readable text. Scanned images may need OCR, which is not implemented. Keyword overlap can miss synonyms and equivalent experience or overvalue repeated words. Review source evidence and use consistent, job-relevant criteria; never reject applicants solely on these scores.

### Authentication, persistence and privacy

- JWT authentication scopes every workspace request to the recruiter. Candidate/job lookups and matching/interview routes enforce ownership server-side.
- Alembic revision `0001_initial` creates the schema; `0002_workspace_ownership` adds recruiter ownership. Legacy rows without an assigned owner are deliberately inaccessible pending provenance review.
- Uploaded original files are not retained by the upload endpoint; extracted resume text and fields remain in the database until deletion/reset.
- A strong unique secret and specific allowed frontend origins are required for a production configuration. Keep the key and optional Gemini credential server-side.

## API reference

The interactive [Swagger/OpenAPI UI](https://hiresense-ai-api-hix9.onrender.com/docs) is generated directly from FastAPI.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Database readiness |
| POST | `/api/auth/register`, `/api/auth/login` | Register or authenticate |
| GET | `/api/auth/me` | Current recruiter |
| GET | `/api/dashboard/stats` | Workspace metrics |
| POST | `/api/resumes/upload` | Parse multipart upload |
| GET | `/api/candidates` | List owned candidates |
| GET / DELETE | `/api/candidates/{id}` | Inspect or delete candidate |
| GET / POST | `/api/jobs` | List or create roles |
| DELETE | `/api/jobs/{id}` | Delete role |
| POST | `/api/matching/jobs/{id}/run` | Generate persisted comparisons |
| GET | `/api/matching/jobs/{id}/results` | Retrieve saved comparisons |
| GET | `/api/matching/candidates/{id}/jobs/{id}/analysis` | Candidate-role analysis |
| POST | `/api/interviews/generate` | Generate candidate-role interview questions |

All workspace endpoints require a bearer token and applicable ownership authorization.

## Getting started

**Requirements:** Python 3.12, Node.js 22+, npm. A Gemini API key is optional.

```powershell
git clone https://github.com/Sohanoo7/HireSense-AI.git
cd HireSense-AI/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Configure a unique SECRET_KEY for your own environment.
alembic upgrade head
uvicorn app.main:app --reload
```

In a second terminal, from the repository root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

API: [127.0.0.1:8000](http://127.0.0.1:8000/docs) · Frontend: [localhost:5173](http://localhost:5173).

On macOS/Linux use `source .venv/bin/activate` and `cp .env.example .env`.

| Environment variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite local/demo or managed PostgreSQL URI |
| `SECRET_KEY` | Unique secret for token signing; at least 32 characters in production |
| `APP_ENV`, `DEBUG` | Runtime environment and debugging |
| `CORS_ORIGINS` | Exact comma-separated allowed origins |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional generative analysis; omit key for fallback |
| `MAX_UPLOAD_SIZE_MB` | Upload-size limit |
| `VITE_API_BASE_URL` | Backend origin plus `/api` |
| `VITE_DEMO_MODE` | Portfolio safety notice; disable only for appropriately governed private deployment |

See [backend template](backend/.env.example), [frontend template](frontend/.env.example) and [deployment guide](docs/DEPLOYMENT.md).

## Repository structure

```text
backend/
  app/api/routes/            Authentication, resumes, jobs, candidates,
                             matching, interviews and dashboard
  app/core/                  Configuration and JWT security
  app/db/                    SQLAlchemy configuration
  app/models/                Relational models
  app/services/              Text extraction, matching and AI
  migrations/                Alembic revisions
  tests/                     API and core regression tests
frontend/
  src/App.jsx                React recruiter workspace
  src/api.js                 API client and bearer tokens
  scripts/                   Synthetic browser screenshot capture
docs/                        Deployment and screenshot assets
.github/workflows/           CI and screenshot reproduction
VERIFICATION.md              Test/deployment evidence
```

## Quality assurance

| Check | Evidence |
|---|---|
| Unit and API tests | 10 Pytest tests passed in the isolated verification environment, including two-recruiter authorization isolation |
| Fresh migration | Alembic migration from empty SQLite database |
| Frontend | Vite production bundle and ESLint (one non-blocking warning in original verification) |
| Dependency review | npm audit recorded zero vulnerabilities in verification |
| Hosted API smoke tests | Registration/login, PDF/DOCX/TXT parsing, job creation, match and interview fallback, cross-user isolation |
| Browser regression | Matching view, sign-in, candidate/job pages, interview fallback and refreshed overview passed isolated browser screenshot automation; see [Actions](https://github.com/Sohanoo7/HireSense-AI/actions) for latest results |

```sh
cd backend && pytest -q
cd ../frontend && npm ci && npm run lint && npm run build
```

Historical [successful CI run](https://github.com/Sohanoo7/HireSense-AI/actions/runs/52949491866) · [Verification report](VERIFICATION.md). Gemini inference, managed PostgreSQL and full production browser verification remain pending. No audited security, hiring fairness or model accuracy claims are made.

## Deployment

Vercel serves the Vite frontend; Render hosts the FastAPI API. The demo intentionally uses disposable storage. For durable private deployment, configure a managed PostgreSQL instance (e.g. `postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`), run `alembic upgrade head` before startup and back up existing database data. Configure a strong `SECRET_KEY`, exact CORS origins, production environment and disabled debug.

Before processing actual candidate information: implement appropriate retention/deletion controls, secure backups, malware scanning, rate limiting, secure session handling, monitoring, accessibility assessment and a responsible AI review process. Verify optional Gemini and its data-processing implications. Scores must remain advisory and subject to meaningful human review.

**Built by [Sohan Chakraborty](https://github.com/Sohanoo7)** · [Hosted demo](https://hiresense-ai-one.vercel.app/) · [API docs](https://hiresense-ai-api-hix9.onrender.com/docs)
