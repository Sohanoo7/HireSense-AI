import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Candidate
from app.api.deps import current_user

router = APIRouter(prefix="/candidates", tags=["Candidates"])

def serialize(c):
    return {"id":c.id,"name":c.name,"email":c.email,"phone":c.phone,"headline":c.headline,"skills":json.loads(c.skills or "[]"),"education":c.education,"experience":c.experience,"summary":c.summary,"filename":c.filename,"created_at":c.created_at.isoformat()}

@router.get("")
def list_candidates(db: Session = Depends(get_db), user=Depends(current_user)):
    return [serialize(c) for c in db.query(Candidate).filter_by(owner_id=user.id).order_by(Candidate.created_at.desc()).all()]

@router.get("/{candidate_id}")
def get_candidate(candidate_id: int, db: Session = Depends(get_db), user=Depends(current_user)):
    c=db.query(Candidate).filter_by(id=candidate_id, owner_id=user.id).first()
    if not c: raise HTTPException(404,"Candidate not found")
    return {**serialize(c),"resume_text":c.resume_text}

@router.delete("/{candidate_id}")
def delete_candidate(candidate_id: int, db: Session = Depends(get_db), user=Depends(current_user)):
    c=db.query(Candidate).filter_by(id=candidate_id, owner_id=user.id).first()
    if not c: raise HTTPException(404,"Candidate not found")
    db.delete(c); db.commit()
    return {"message":"Candidate deleted"}
