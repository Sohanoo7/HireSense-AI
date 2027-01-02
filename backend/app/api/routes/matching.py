import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import update
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Candidate, Job, MatchResult
from app.services.matching_engine import calculate_match
from app.services.ai_service import analyze_resume
from app.api.deps import current_user
from app.core.rate_limit import limited_user

router=APIRouter(prefix="/matching",tags=["AI matching"])

@router.post("/jobs/{job_id}/run")
def run_matching(job_id:int, db:Session=Depends(get_db), user=Depends(limited_user("match-run", 6))):
    query = db.query(Job).filter_by(id=job_id, owner_id=user.id)
    if db.bind.dialect.name == "sqlite":
        # SQLite writers must reserve the database before reading prior results.
        db.execute(update(Job).where(Job.id == job_id, Job.owner_id == user.id).values(id=Job.id))
        job = query.first()
    else:
        job = query.with_for_update().first()
    if not job:
        raise HTTPException(404, "Job not found")
    required=json.loads(job.required_skills or "[]")
    results=[]
    for c in db.query(Candidate).filter_by(owner_id=user.id).all():
        result=calculate_match(c.resume_text,json.loads(c.skills or "[]"),job.description,required)
        fields = {
            "score": result["score"],
            "matched_skills": json.dumps(result["matched_skills"]),
            "missing_skills": json.dumps(result["missing_skills"]),
            "explanation": result["explanation"],
        }
        row = db.query(MatchResult).filter_by(candidate_id=c.id, job_id=job.id).order_by(MatchResult.id.desc()).first()
        if row is None:
            db.add(MatchResult(candidate_id=c.id, job_id=job.id, **fields))
        else:
            for field, value in fields.items():
                setattr(row, field, value)
        results.append({"candidate_id":c.id,"candidate_name":c.name,**result})
    db.commit()
    return {"job_id":job.id,"results":sorted(results,key=lambda x:x["score"],reverse=True),"note":"Scores are decision-support signals, not hiring decisions."}

@router.get("/jobs/{job_id}/results")
def get_results(job_id:int,db:Session=Depends(get_db),user=Depends(current_user)):
    if not db.query(Job).filter_by(id=job_id, owner_id=user.id).first(): raise HTTPException(404,"Job not found")
    rows=db.query(MatchResult).join(Candidate).filter(MatchResult.job_id == job_id, Candidate.owner_id == user.id).order_by(MatchResult.score.desc()).all()
    return [{"candidate_id":r.candidate_id,"candidate_name":r.candidate.name,"score":r.score,"matched_skills":json.loads(r.matched_skills),"missing_skills":json.loads(r.missing_skills),"explanation":r.explanation} for r in rows]

@router.get("/candidates/{candidate_id}/jobs/{job_id}/analysis")
def candidate_analysis(candidate_id:int,job_id:int,db:Session=Depends(get_db),user=Depends(limited_user("candidate-analysis", 10))):
    c=db.query(Candidate).filter_by(id=candidate_id, owner_id=user.id).first(); j=db.query(Job).filter_by(id=job_id, owner_id=user.id).first()
    if not c or not j: raise HTTPException(404,"Candidate or job not found")
    result=analyze_resume(c.resume_text,j.description)
    return result or {"summary":c.summary[:600],"strengths":json.loads(c.skills or "[]"),"gaps":[],"recommended_questions":[],"mode":"rule-based fallback","note":"Configure GEMINI_API_KEY to enable LLM analysis."}
