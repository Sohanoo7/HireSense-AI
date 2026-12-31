import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Job
from app.schemas.schemas import JobIn
from app.api.deps import current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])

@router.get("")
def list_jobs(db: Session = Depends(get_db), user=Depends(current_user)):
    return [{"id":j.id,"title":j.title,"department":j.department,"location":j.location,"description":j.description,"required_skills":json.loads(j.required_skills or "[]"),"created_at":j.created_at.isoformat()} for j in db.query(Job).filter_by(owner_id=user.id).order_by(Job.created_at.desc()).all()]

@router.post("")
def create_job(data: JobIn, db: Session = Depends(get_db), user=Depends(current_user)):
    job = Job(owner_id=user.id, title=data.title, department=data.department, location=data.location, description=data.description, required_skills=json.dumps(data.required_skills))
    db.add(job); db.commit(); db.refresh(job)
    return {"id":job.id,"title":job.title,"department":job.department,"location":job.location,"description":job.description,"required_skills":data.required_skills}

@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db), user=Depends(current_user)):
    job = db.query(Job).filter_by(id=job_id, owner_id=user.id).first()
    if not job: raise HTTPException(404, "Job not found")
    db.delete(job); db.commit()
    return {"message":"Job deleted"}
