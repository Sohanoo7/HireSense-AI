from time import perf_counter
from uuid import uuid4
import json
import logging

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.config import settings

logger = logging.getLogger("uvicorn.error")


async def record_request(request: Request, call_next):
    started = perf_counter()
    request_id = uuid4().hex
    path = request.url.path
    length = request.headers.get("content-length")
    upload = path == "/api/resumes/upload"
    byte_limit = (settings.max_upload_size_mb + 1) * 1024 * 1024 if upload else 512 * 1024
    try:
        if length and length.isdecimal() and int(length) > byte_limit:
            response = JSONResponse({"detail": "Request exceeds the size limit"}, status_code=413)
        else:
            response = await call_next(request)
    except Exception:
        logger.error("Unhandled request error request_id=%s", request_id)
        response = JSONResponse({"detail": "The service could not complete the request"}, status_code=500)

    response.headers["X-Request-ID"] = request_id
    route = request.scope.get("route")
    logger.info(json.dumps({
        "event": "api_request", "request_id": request_id, "method": request.method,
        "route": getattr(route, "path", "unmatched"), "status": response.status_code,
        "duration_ms": round((perf_counter() - started) * 1000, 1),
    }))
    return response


async def invalid_request(_request: Request, error: RequestValidationError):
    details = [
        {"loc": entry["loc"], "msg": entry["msg"], "type": entry["type"]}
        for entry in error.errors()
    ]
    return JSONResponse({"detail": details}, status_code=422)
