import json
from pathlib import Path
from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from starlette.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Candidate
from app.core.config import settings
from app.services.resume_parser import extract_text, parse_resume
from app.core.rate_limit import limited_user

router = APIRouter(prefix="/resumes", tags=["Resume intelligence"])
ALLOWED={".pdf",".docx",".txt"}

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...), db: Session = Depends(get_db), user=Depends(limited_user("resume-upload", 10))):
    suffix=Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED: raise HTTPException(415,"Only PDF, DOCX and TXT files are supported")
    content=await file.read(settings.max_upload_size_mb*1024*1024 + 1)
    await file.close()
    if len(content)>settings.max_upload_size_mb*1024*1024: raise HTTPException(413,"File exceeds upload size limit")
    try: text=await run_in_threadpool(extract_text, file.filename, content)
    except Exception: raise HTTPException(400,"Unable to parse this resume.")
    if len(text.strip())<30: raise HTTPException(400,"Could not extract enough text. The file may be scanned or empty.")
    parsed=parse_resume(text)
    # Retain extracted fields, not the original uploaded file.
    candidate=Candidate(owner_id=user.id, name=parsed["name"],email=parsed["email"],phone=parsed["phone"],headline=parsed["headline"],skills=json.dumps(parsed["skills"]),education=parsed["education"],experience=parsed["experience"],summary=parsed["summary"],resume_text=text,filename=Path(file.filename or "").name[:255])
    db.add(candidate); db.commit(); db.refresh(candidate)
    return {"message":"Resume uploaded and parsed","candidate":{"id":candidate.id,"name":candidate.name,"email":candidate.email,"phone":candidate.phone,"skills":parsed["skills"],"filename":candidate.filename}}
