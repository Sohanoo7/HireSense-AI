from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import Base, engine
from fastapi.exceptions import RequestValidationError
from app.core.requests import invalid_request, record_request
from sqlalchemy import text
from fastapi import HTTPException
from app.models import models
from app.api.routes import auth, jobs, candidates, resumes, matching, interviews, dashboard

if settings.app_env.lower() != "production":
    Base.metadata.create_all(bind=engine)
app=FastAPI(title=settings.app_name,description="AI-powered recruitment and resume intelligence platform",version="1.0.0")
app.middleware("http")(record_request)
app.add_exception_handler(RequestValidationError, invalid_request)
origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
app.include_router(auth.router,prefix="/api")
app.include_router(jobs.router,prefix="/api")
app.include_router(candidates.router,prefix="/api")
app.include_router(resumes.router,prefix="/api")
app.include_router(matching.router,prefix="/api")
app.include_router(interviews.router,prefix="/api")
app.include_router(dashboard.router,prefix="/api")

@app.get("/")
def home():
    return {"message":"Welcome to HireSense AI","status":"Running successfully","version":"1.0.0"}

@app.get("/health")
def health_check():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1 FROM request_budgets LIMIT 1"))
    except Exception:
        raise HTTPException(503, "Database unavailable")
    return {"status":"healthy"}
