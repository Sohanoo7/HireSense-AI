from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db.database import get_db
from app.models.models import User
from app.schemas.schemas import RegisterIn, LoginIn
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register")
def register(data: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email.lower()).first():
        raise HTTPException(409, "Email already registered")
    user = User(name=data.name, email=data.email.lower(), password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Email already registered")
    db.refresh(user)
    return {"access_token": create_access_token(user.email), "token_type":"bearer", "user":{"id":user.id,"name":user.name,"email":user.email}}

@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": create_access_token(user.email), "token_type":"bearer", "user":{"id":user.id,"name":user.name,"email":user.email}}

@router.get("/me")
def me(user=Depends(current_user)):
    return {"id":user.id,"name":user.name,"email":user.email}
