from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Candidate(Base):
    __tablename__ = "candidates"
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    email = Column(String(255), default="")
    phone = Column(String(60), default="")
    headline = Column(String(255), default="")
    skills = Column(Text, default="[]")
    education = Column(Text, default="")
    experience = Column(Text, default="")
    summary = Column(Text, default="")
    resume_text = Column(Text, default="")
    filename = Column(String(255), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    matches = relationship("MatchResult", back_populates="candidate", cascade="all, delete-orphan")

class Job(Base):
    __tablename__ = "jobs"
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(180), nullable=False)
    department = Column(String(120), default="")
    location = Column(String(120), default="")
    description = Column(Text, nullable=False)
    required_skills = Column(Text, default="[]")
    created_at = Column(DateTime, default=datetime.utcnow)
    matches = relationship("MatchResult", back_populates="job", cascade="all, delete-orphan")

class MatchResult(Base):
    __tablename__ = "match_results"
    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    score = Column(Float, nullable=False)
    matched_skills = Column(Text, default="[]")
    missing_skills = Column(Text, default="[]")
    explanation = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    candidate = relationship("Candidate", back_populates="matches")
    job = relationship("Job", back_populates="matches")

class RequestBudget(Base):
    __tablename__ = "request_budgets"
    key = Column(String(64), primary_key=True)
    reset_at = Column(Integer, nullable=False, index=True)
    count = Column(Integer, nullable=False)
