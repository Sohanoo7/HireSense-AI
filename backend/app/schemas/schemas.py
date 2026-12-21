from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class JobIn(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    department: str = ""
    location: str = ""
    description: str = Field(min_length=20)
    required_skills: List[str] = []

class CandidateOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    headline: str
    skills: list
    education: str
    experience: str
    summary: str
    filename: str
    class Config:
        from_attributes = True
