from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db.database import get_db
from app.models.models import User
from app.schemas.schemas import RegisterIn, LoginIn
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import current_user
from app.core.rate_limit import limit_login, limit_registration

router = APIRouter(prefix="/auth", tags=["Authentication"])

DUMMY_PASSWORD_HASH = hash_password("unregistered-user-placeholder")

@router.post("/register", dependencies=[Depends(limit_registration)])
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

@router.post("/login", dependencies=[Depends(limit_login)])
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    password_valid = verify_password(data.password, user.password_hash if user else DUMMY_PASSWORD_HASH)
    if not user or not password_valid:
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": create_access_token(user.email), "token_type":"bearer", "user":{"id":user.id,"name":user.name,"email":user.email}}

@router.get("/me")
def me(user=Depends(current_user)):
    return {"id":user.id,"name":user.name,"email":user.email}
