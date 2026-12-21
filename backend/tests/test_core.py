import os, tempfile
os.environ["DATABASE_URL"]="sqlite:///./test_hiresense.db"
os.environ["SECRET_KEY"]="test-secret-key"
from app.services.matching_engine import calculate_match
from app.services.resume_parser import parse_resume
from app.core.security import hash_password, verify_password, create_access_token, decode_access_token

def test_password_hash_and_verify():
    hashed=hash_password("StrongPass123")
    assert hashed != "StrongPass123"
    assert verify_password("StrongPass123",hashed)
    assert not verify_password("wrong",hashed)

def test_token_roundtrip():
    token=create_access_token("test@example.com")
    assert decode_access_token(token)=="test@example.com"

def test_resume_skill_extraction():
    parsed=parse_resume("Asha Sen\nasha@example.com\nPython SQL React FastAPI")
    assert parsed["name"]=="Asha Sen"
    assert parsed["email"]=="asha@example.com"
    assert {"python","sql","react","fastapi"}.issubset(set(parsed["skills"]))

def test_matching_returns_explainable_score():
    result=calculate_match("Python SQL data analysis dashboard",["python","sql"],"Need Python SQL and dashboard reporting",["Python","SQL","Power BI"])
    assert 0 <= result["score"] <= 100
    assert result["matched_skills"]==["Python","SQL"]
    assert result["missing_skills"]==["Power BI"]
    assert "decision" in result["explanation"]
