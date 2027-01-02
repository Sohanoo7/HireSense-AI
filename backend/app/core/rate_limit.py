import hmac
import logging
from time import time

from fastapi import Depends, HTTPException, Request
from sqlalchemy import case, delete, or_
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import current_user
from app.core.config import settings
from app.db.database import engine
from app.models.models import RequestBudget

logger = logging.getLogger("uvicorn.error")


def consume_budget(scope: str, subject: str, limit: int, seconds: int = 60) -> None:
    now = int(time())
    window_end = (now // seconds + 1) * seconds
    key = hmac.digest(settings.secret_key.encode(), f"{scope}:{subject}".encode(), "sha256").hex()
    budget = RequestBudget.__table__
    insert = pg_insert if engine.dialect.name == "postgresql" else sqlite_insert
    expired = budget.c.reset_at <= now
    statement = insert(budget).values(key=key, reset_at=window_end, count=1)
    statement = statement.on_conflict_do_update(
        index_elements=[budget.c.key],
        set_={"count": case((expired, 1), else_=budget.c.count + 1), "reset_at": window_end},
        where=or_(expired, budget.c.count < limit),
    ).returning(budget.c.count)
    try:
        with engine.begin() as connection:
            hits = connection.execute(statement).scalar_one_or_none()
            if hits == 1:
                connection.execute(delete(budget).where(budget.c.reset_at < now - 3600))
    except SQLAlchemyError:
        logger.error("Rate budget storage unavailable")
        raise HTTPException(503, "Request service temporarily unavailable") from None
    if hits is None:
        raise HTTPException(429, "Too many requests. Try again shortly.",
                            headers={"Retry-After": str(window_end - now)})


def limit_login(request: Request) -> None:
    consume_budget("login", request.client.host if request.client else "unknown", 30)


def limit_registration(request: Request) -> None:
    consume_budget("register", request.client.host if request.client else "unknown", 10)


def limited_user(scope: str, limit: int):
    def check(user=Depends(current_user)):
        consume_budget(scope, str(user.id), limit)
        return user
    return check
