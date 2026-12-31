# HireSense AI

Recruiter workspaces · Explainable candidate matching · Resume intelligence

HireSense AI brings job descriptions, resume parsing, candidate profiles, matching and interview preparation together in a React dashboard backed by a FastAPI service.

**[Hosted portfolio demo](https://hiresense-ai-one.vercel.app/)** · [API health](https://hiresense-ai-api-hix9.onrender.com/health) · [API documentation](https://hiresense-ai-api-hix9.onrender.com/docs) · [Deployment notes](docs/DEPLOYMENT.md)

> **Portfolio demo only:** use synthetic recruiter accounts and fictional resumes. The free Render API may sleep and the SQLite database is disposable; data can disappear after a restart or redeployment. Use a separate managed PostgreSQL database for durable private use. Do not upload real candidate data.

## Recruiter walkthrough

1. Register a unique test account and sign in.
2. Create a fictional job description and provide relevant required skills.
3. Upload a synthetic, text-based PDF, DOCX or TXT resume. Inspect the extracted candidate profile.
4. Choose the job and run the matching engine. Compare the matched/missing skills and score explanation.
5. Generate an interview guide. The deterministic fallback works without a Gemini key.

## Architecture

```mermaid
flowchart LR
  R[Recruiter] --> F[React + Vite dashboard]
  F -->|HTTPS / JSON / bearer token| A[FastAPI API]
  A --> G[Authentication and ownership checks]
  G --> DB[(SQLAlchemy / SQLite or PostgreSQL)]
  G --> P[Resume parser]
  G --> M[TF-IDF and skill matching]
  G -. Optional analysis .-> AI[Gemini API]
```

Matching blends TF-IDF cosine similarity (55%) and required-skill coverage (45%). Scores are decision-support signals, not automated hiring decisions. Review source evidence and use consistent, relevant criteria with human review.

## Capabilities

| Workspace | Function |
|---|---|
| Overview | Candidate, job and match metrics scoped to the signed-in recruiter |
| Candidates | Resume upload and text extraction, search, details and deletion |
| Jobs | Create, list and delete job descriptions |
| AI matching | Explainable candidate-role score, matched and missing skills |
| Interview guide | Questions grounded in the role and resume, with optional Gemini analysis |

## Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Axios, Lucide |
| API | Python 3.12, FastAPI, Pydantic, SQLAlchemy |
| Persistence | SQLite (local/demo), PostgreSQL (managed), Alembic migrations |
| Resume parsing | PyMuPDF, python-docx |
| Matching | scikit-learn, TF-IDF, cosine similarity |
| AI | Optional Google Gemini |
| Verification | Pytest, ESLint, Vite production build |

## Getting started

Prerequisites: Python 3.12, Node.js 22+, npm.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Set a unique SECRET_KEY; GEMINI_API_KEY is optional.
alembic upgrade head
uvicorn app.main:app --reload
```

In a separate shell:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

API: http://127.0.0.1:8000 · Dashboard: http://localhost:5173

## Database and authorization

Recruiter-owned candidates and jobs carry an owner ID. All read, update/delete, matching, interview, and statistics routes enforce recruiter ownership server-side. Revision 0002 adds ownership to existing databases; old unassigned records are deliberately inaccessible until a trusted administrator assigns them after reviewing provenance. Back up existing databases before upgrading. Never arbitrarily assign legacy resumes to a recruiter.

For private managed PostgreSQL, configure `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE` via the hosting dashboard. Run `alembic upgrade head` before starting production. Original resume files are not retained by the upload endpoint; extracted text and fields remain in the recruiter's workspace until deletion or disposable database reset.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Readiness |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me`, `/api/dashboard/stats` | Authenticated |
| POST | `/api/resumes/upload` | Authenticated |
| GET / DELETE | `/api/candidates/{id}` | Owner only |
| GET / POST | `/api/jobs` | Own workspace |
| DELETE | `/api/jobs/{id}` | Owner only |
| POST | `/api/matching/jobs/{id}/run` | Own job and candidates |
| GET | `/api/matching/jobs/{id}/results` | Owner only |
| GET | `/api/matching/candidates/{id}/jobs/{id}/analysis` | Owner only |
| POST | `/api/interviews/generate` | Own candidate and job |

## Verification

```sh
cd backend && pytest -q
cd ../frontend && npm ci && npm run lint && npm run build
```

On 31 December 2026, the isolated test environment recorded 10 passed backend tests, including a two-recruiter access-isolation regression. A fresh SQLite migration and Vite production bundle passed. The lint command completed with one non-blocking warning. Gemini inference, durable PostgreSQL, and full production browser workflows require further verification; see [verification notes](VERIFICATION.md). No production security certification is claimed.

## Deployment

Vercel serves the Vite frontend; Render hosts the FastAPI API. Set `VITE_API_BASE_URL` to the API's HTTPS URL plus `/api`, and `CORS_ORIGINS` to the exact frontend origin. Configure a strong unique `SECRET_KEY`, `APP_ENV=production`, `DEBUG=false`, and optional `GEMINI_API_KEY` securely.

For durable private deployment, configure a managed database and backups, disable the disposable demo warning with `VITE_DEMO_MODE=false` only after configuring appropriate retention and privacy controls, add rate limiting, malware scanning, dependency monitoring, and audit controls. Never commit secrets or actual candidate records.

Built by [Sohan Chakraborty](https://github.com/Sohanoo7).
