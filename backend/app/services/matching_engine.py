import json, re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def _terms(text):
    return set(re.findall(r"[a-zA-Z][a-zA-Z0-9+#.]{1,}", text.lower()))

def calculate_match(resume_text: str, skills: list[str], job_description: str, required_skills: list[str]):
    resume_terms, job_terms = _terms(resume_text), _terms(job_description)
    try:
        semantic = float(cosine_similarity(TfidfVectorizer(stop_words="english").fit_transform([resume_text or " ", job_description or " "]))[0,1])
    except Exception:
        semantic = 0.0
    required = [s.strip() for s in required_skills if s.strip()]
    candidate_skills = {s.lower() for s in skills}
    matched = [s for s in required if s.lower() in candidate_skills or s.lower() in resume_text.lower()]
    missing = [s for s in required if s not in matched]
    skill_score = len(matched) / len(required) if required else (len(resume_terms & job_terms) / max(1, len(job_terms)))
    score = round(max(0, min(100, (semantic * 55 + skill_score * 45))), 1)
    if not required:
        score = round(semantic * 100, 1)
    return {"score": score, "matched_skills": matched, "missing_skills": missing,
            "explanation": f"Matched {len(matched)} of {len(required)} listed required skills. Text relevance contributes to the overall score. Review the resume evidence before making any decision."}
