"""FastAPI entrypoint for the AI Wealth Copilot Python tool server."""
from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes import router as tools_router
from app.config import settings
from app.models.response_model import error_envelope
from app.utils.helpers import logger

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

app = FastAPI(
    title="AI Wealth Copilot — Python Tool Server",
    version="1.0.0",
    description="MCP-style tool server providing portfolio, simulation, and stock tools.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def _resolve_tool(path: str) -> str:
    if path.startswith("/portfolio"):
        return "portfolio"
    if path.startswith("/simulate"):
        return "simulation"
    if path.startswith("/stock"):
        return "stock"
    return "unknown"


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    tool = _resolve_tool(request.url.path)
    first = exc.errors()[0] if exc.errors() else {"msg": "Invalid request"}
    field = ".".join(str(p) for p in first.get("loc", []) if p not in ("query",))
    message = f"{field}: {first.get('msg')}" if field else first.get("msg", "Invalid request")
    return JSONResponse(status_code=422, content=error_envelope(tool, message))


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    tool = _resolve_tool(request.url.path)
    return JSONResponse(
        status_code=exc.status_code,
        content=error_envelope(tool, str(exc.detail)),
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    tool = _resolve_tool(request.url.path)
    logger.exception("Unhandled error on %s", request.url.path)
    return JSONResponse(
        status_code=500,
        content=error_envelope(tool, "Internal server error"),
    )


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-wealth-python-service", "env": settings.env}


app.include_router(tools_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=not settings.is_prod,
        log_level=settings.log_level.lower(),
    )
