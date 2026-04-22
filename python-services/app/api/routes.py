"""HTTP routes for the MCP tool server.

Every endpoint wraps its service call in a uniform success/error envelope
so the Node orchestrator can rely on a single response shape.
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from app.models.response_model import (
    PortfolioResponse,
    RebalanceRequest,
    RebalanceResponse,
    SimulationResponse,
    StockResponse,
    error_envelope,
    success_envelope,
)
from app.services.portfolio import build_portfolio
from app.services.rebalance import rebalance_portfolio
from app.services.simulation import run_simulation
from app.services.stocks import StockServiceError, get_stock_quote
from app.utils.helpers import ValidationError, logger

router = APIRouter()


def _bad_request(tool: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=400, content=error_envelope(tool, message))


def _upstream_error(tool: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=502, content=error_envelope(tool, message))


def _server_error(tool: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=500, content=error_envelope(tool, message))


# ---------------------------------------------------------------- portfolio
@router.get("/portfolio", response_model=PortfolioResponse)
async def portfolio_route(
    amount: float = Query(..., gt=0, description="Investable amount"),
    risk: str = Query(..., description="low | medium | high"),
):
    try:
        data = build_portfolio(amount=amount, risk=risk)
        return success_envelope("portfolio", data)
    except ValidationError as exc:
        return _bad_request("portfolio", str(exc))
    except Exception as exc:  # noqa: BLE001
        logger.exception("portfolio endpoint failed")
        return _server_error("portfolio", f"Internal error: {exc}")


# ---------------------------------------------------------------- simulation
@router.get("/simulate", response_model=SimulationResponse)
async def simulate_route(
    amount: float = Query(..., gt=0, description="Principal amount"),
    years: float = Query(..., gt=0, description="Investment horizon in years"),
    rate: float = Query(..., ge=0, description="Annual return rate as percent (e.g. 12)"),
    sip: Optional[float] = Query(
        None, ge=0, description="Optional monthly SIP contribution"
    ),
):
    try:
        data = run_simulation(amount=amount, years=years, rate=rate, sip=sip)
        return success_envelope("simulation", data)
    except ValidationError as exc:
        return _bad_request("simulation", str(exc))
    except Exception as exc:  # noqa: BLE001
        logger.exception("simulate endpoint failed")
        return _server_error("simulation", f"Internal error: {exc}")


# ---------------------------------------------------------------- stock
@router.get("/stock", response_model=StockResponse)
async def stock_route(
    ticker: str = Query(..., min_length=1, max_length=15, description="Stock ticker symbol"),
):
    try:
        data = get_stock_quote(ticker=ticker)
        return success_envelope("stock", data)
    except ValidationError as exc:
        return _bad_request("stock", str(exc))
    except StockServiceError as exc:
        return _upstream_error("stock", str(exc))
    except Exception as exc:  # noqa: BLE001
        logger.exception("stock endpoint failed")
        return _server_error("stock", f"Internal error: {exc}")


# ---------------------------------------------------------------- rebalance
@router.post("/rebalance", response_model=RebalanceResponse)
async def rebalance_route(body: RebalanceRequest):
    try:
        data = rebalance_portfolio(current=body.current, risk=body.risk)
        return success_envelope("rebalance", data)
    except ValidationError as exc:
        return _bad_request("rebalance", str(exc))
    except Exception as exc:  # noqa: BLE001
        logger.exception("rebalance endpoint failed")
        return _server_error("rebalance", f"Internal error: {exc}")
