from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.database import get_db
from app.models.models import Candidate, Job, MatchResult
from app.api.deps import current_user

router=APIRouter(prefix="/dashboard",tags=["Dashboard"])

@router.get("/stats")
def stats(db:Session=Depends(get_db),user=Depends(current_user)):
    total_candidates=db.query(func.count(Candidate.id)).filter(Candidate.owner_id == user.id).scalar() or 0
    total_jobs=db.query(func.count(Job.id)).filter(Job.owner_id == user.id).scalar() or 0
    total_matches=db.query(func.count(MatchResult.id)).join(Candidate).join(Job).filter(Candidate.owner_id == user.id, Job.owner_id == user.id).scalar() or 0
    avg_score=db.query(func.avg(MatchResult.score)).join(Candidate).join(Job).filter(Candidate.owner_id == user.id, Job.owner_id == user.id).scalar() or 0
    return {"total_candidates":total_candidates,"active_jobs":total_jobs,"matches_run":total_matches,"average_match_score":round(float(avg_score),1)}
