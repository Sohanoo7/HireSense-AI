# HireSense AI — Recruitment & Resume Intelligence Platform

HireSense AI is a full-stack recruitment workflow application. It parses PDF/DOCX/TXT resumes, stores candidate profiles, manages job descriptions, calculates explainable candidate-role matching signals, and generates structured interview questions. Gemini-powered analysis is enabled when a Gemini API key is configured; core parsing and matching work without it.

## Features
- Recruiter registration, login and JWT-protected APIs
- PDF, DOCX and TXT resume upload and text extraction
- Candidate profile and skill extraction
- Job description and required-skill management
- Explainable matching using TF-IDF text similarity and required-skill coverage
- Optional Gemini resume analysis and interview question generation
- Dashboard metrics, candidate search and interview guide export
- PostgreSQL support; SQLite is the zero-configuration local default

## Stack
React, Vite, FastAPI, SQLAlchemy, PostgreSQL/SQLite, PyMuPDF, python-docx, scikit-learn, Google Gemini API.

## Run locally (Windows PowerShell)

### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and add GEMINI_API_KEY and a unique SECRET_KEY
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000 | Swagger: http://127.0.0.1:8000/docs

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Frontend: http://localhost:5173

Create an account from the sign-in page. Then create a job, upload resumes, run matching, and generate interview questions.

## Database
SQLite is used by default (`backend/hiresense.db`). For PostgreSQL set:
`DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE`
The application creates tables at startup. For production, use managed PostgreSQL and persistent file storage.

## Tests
```powershell
cd backend
pytest -q
```

## Deployment
- Backend: deploy `backend` as a Python web service; build command `pip install -r requirements.txt`; start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Set `DATABASE_URL`, `SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CORS_ORIGINS`, `UPLOAD_DIR` in the hosting provider environment.
- Frontend: deploy `frontend` as a Vite static site; build `npm run build`; output `dist`; set `VITE_API_BASE_URL` to the deployed backend URL plus `/api`.
- Configure the backend `CORS_ORIGINS` with the exact deployed frontend origin.
- Important: local disk uploads on ephemeral hosting may not persist across redeploys. Use object storage (S3-compatible) for production resumes.

## Responsible AI
Matching scores are decision-support signals, not hiring decisions. Review source resumes and evidence. Use consistent, job-related criteria, do not score protected traits, and provide human review. Gemini output is advisory and may be inaccurate.

## Security notes
Use HTTPS in production, a strong unique secret, managed secrets, database backups, upload malware scanning, rate limiting, retention controls and object storage. Do not commit `.env`, resume files, database files or API keys.
