# Deployment checklist

## Backend service
1. Create a Python web service from the `backend` directory.
2. Install: `pip install -r requirements.txt`
3. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Configure environment variables from `backend/.env.example`.
5. Use a managed PostgreSQL database and persistent/object storage for uploaded resumes.
6. Set `CORS_ORIGINS` to the deployed frontend origin.

## Frontend static site
1. Set root directory to `frontend`.
2. Build command: `npm install && npm run build`
3. Publish directory: `dist`
4. Set `VITE_API_BASE_URL=https://YOUR-BACKEND-DOMAIN/api`

## Verify
- GET `/health` returns `{"status":"healthy"}`.
- Swagger `/docs` loads.
- Register/login works.
- Upload one text-based PDF and one DOCX.
- Create a job, run matching, generate interview questions.
