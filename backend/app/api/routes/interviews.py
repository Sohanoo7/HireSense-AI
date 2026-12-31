from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Candidate, Job
from app.services.ai_service import interview_questions
from app.api.deps import current_user

router=APIRouter(prefix="/interviews",tags=["Interview generator"])

@router.post("/generate")
def generate(candidate_id:int,job_id:int,db:Session=Depends(get_db),user=Depends(current_user)):
    candidate=db.query(Candidate).filter_by(id=candidate_id, owner_id=user.id).first(); job=db.query(Job).filter_by(id=job_id, owner_id=user.id).first()
    if not candidate or not job: raise HTTPException(404,"Candidate or job not found")
    return interview_questions(candidate.resume_text,job.description)
