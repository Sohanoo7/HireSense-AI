# Deployment checklist

## Public portfolio demo

- Frontend: https://hiresense-ai-one.vercel.app/
- API: https://hiresense-ai-api-hix9.onrender.com/
- API readiness: https://hiresense-ai-api-hix9.onrender.com/health

The hosted demo is intentionally disposable. The free Render instance may sleep and SQLite data can reset on restart or deployment. Only use synthetic accounts, job descriptions and resumes; do not upload real candidate data. Gemini is optional and the fallback works without an API key.

## Backend service (Render)

- Root directory: `backend`
- Runtime: Python 3.12
- Build: `pip install -r requirements.txt`
- Start: `alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- HTTP readiness check: `/health`

Set these variables in Render, not in source control:

| Variable | Value |
|---|---|
| APP_ENV | production |
| DEBUG | false |
| SECRET_KEY | Unique cryptographically random secret |
| DATABASE_URL | SQLite for disposable testing; managed PostgreSQL for durable deployments |
| CORS_ORIGINS | Exact HTTPS origin of the frontend |
| GEMINI_API_KEY | Optional, supplied securely |
| GEMINI_MODEL | Optional configured Gemini model |

The API does not retain original uploaded files. Extracted resume text and profile data are persisted in the database. Before a private production deployment, review data retention, privacy, role permissions, upload validation and rate limiting. Use tested migrations, backups, monitoring and managed persistence.

## Frontend (Vercel)

- Git source: this repository, `main`
- Root directory: `frontend`
- Framework: Vite
- Install: `npm ci`
- Build: `npm run build`
- Output: `dist`
- `VITE_API_BASE_URL`: public API URL plus `/api`

The production build displays a demo-only data notice by default. Set `VITE_DEMO_MODE=false` only for an appropriately secured, durable private deployment.

## Verify

1. Check the frontend, API readiness and CORS preflight.
2. Register and sign in with fictional accounts. Confirm anonymous protected endpoints return 401.
3. Create a fictional job and upload synthetic PDF, DOCX and TXT files.
4. Run matching, inspect results, and create a fallback interview guide.
5. Try another recruiter's IDs using a second account; confirm 404 and empty lists.
6. Delete test records. Review the hosting logs and documented test results in [VERIFICATION.md](../VERIFICATION.md).

## Release operations

| Area | Scope and evidence |
| --- | --- |
| Authentication and authorization | Real workspace requests require the existing signed bearer token and server-side ownership checks. The browser demo has a separate session marker and sends no API requests. |
| Input validation and errors | Pydantic validates credentials and jobs. Uploads are size-checked and restricted to PDF, DOCX, and TXT. Validation responses omit submitted values. |
| Transactions, migrations, and recovery | Matching serializes competing writes to the same job. Alembic applies the rate-budget table before service startup. CI exercises its downgrade and reapply and restores a disposable SQLite backup. |
| API limits and request logging | Login and registration use per-client limits. Uploads, matching, analysis, and interview generation use per-recruiter limits. Check HTTP 429 and its Retry-After header. Structured logs carry a server-generated request ID, route template, status and duration. |
| Secrets and dependency scanning | Keep the backend signing key and optional Gemini key in Render settings. Vite environment variables are public. CI runs npm audit and pip-audit. |
| Testing, accessibility, and performance | Pytest covers authorization and backend workflows. Playwright tests the one-click demo at desktop and mobile sizes, keyboard entry, and isolation from the API. The production demo renders from bundled fixtures, including while Render is asleep. |
| Deployment and monitoring | Check GitHub Actions before releasing. Verify the matching commit in Vercel and Render, the demo and API readiness, and then review platform request logs. The API readiness endpoint checks its migrated database. |
| Review and rollback | Review code, lockfiles, migration changes, and fixture coverage before merging. Use the prior good Vercel deployment and prior good Render artifact independently, then recheck readiness and the public demo. The rate-budget table is additive and can remain during an application rollback. |

The free Render SQLite filesystem is disposable. For durable recruiter data, use managed PostgreSQL and encrypted off-platform exports. For each release, take a backup before running migrations and verify it in a separate recovery database using the matching PostgreSQL version. Use the free Render service and the browser demo for fictional records.

[Render health checks](https://render.com/docs/health-checks) · [Render rollbacks](https://render.com/docs/rollbacks) · [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
