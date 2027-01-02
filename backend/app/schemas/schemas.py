from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints
from typing import Annotated

class RegisterIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

class JobIn(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=180)]
    department: str = Field(default="", max_length=120)
    location: str = Field(default="", max_length=120)
    description: str = Field(min_length=20, max_length=20000)
    required_skills: list[Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]] = Field(default_factory=list, max_length=100)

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
    model_config = ConfigDict(from_attributes=True)
