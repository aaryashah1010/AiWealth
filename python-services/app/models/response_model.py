"""Shared response envelopes and tool payload models.

All endpoints return one of:
    {"tool": "...", "success": true,  "data": {...}}
    {"tool": "...", "success": false, "error": "..."}
"""
from __future__ import annotations

from typing import Any, Generic, Literal, Optional, TypeVar

from pydantic import BaseModel, ConfigDict, Field

ToolName = Literal["portfolio", "simulation", "stock", "rebalance"]

T = TypeVar("T")


class ToolResponse(BaseModel, Generic[T]):
    """Unified success/error envelope used by every tool endpoint."""

    model_config = ConfigDict(populate_by_name=True)

    tool: ToolName
    success: bool
    data: Optional[T] = None
    error: Optional[str] = None


# --- Tool payloads -------------------------------------------------------

class PortfolioAllocation(BaseModel):
    amount: float
    risk: str
    allocation: dict[str, float] = Field(
        ..., description="Percent split by asset class (sums to 100)."
    )
    breakdown: dict[str, float] = Field(
        ..., description="Absolute currency amount per asset class."
    )
    expected_return_percent: float
    risk_score: int
    rationale: str
    assumptions: list[str]


class SimulationResult(BaseModel):
    mode: str
    amount: float
    years: float
    rate: float
    sip: float
    final: float
    total_invested: float
    growth: float
    cagr_percent: float
    series: list[dict[str, float]] = Field(
        ..., description="Year-by-year projected value for charting."
    )
    assumptions: list[str]


class StockQuote(BaseModel):
    ticker: str
    price: float
    previous_close: float
    change: float
    change_percent: float
    currency: Optional[str] = None
    name: Optional[str] = None


class RebalanceAction(BaseModel):
    asset: str
    action: str  # "reduce" | "increase" | "hold"
    by_percent: float


class RebalanceResult(BaseModel):
    risk: str
    current: dict[str, float]
    target: dict[str, float]
    drift: dict[str, float]
    actions: list[RebalanceAction]
    summary: str
    risk_note: str


class RebalanceRequest(BaseModel):
    current: dict[str, float]
    risk: str


# --- Concrete envelope aliases (used by routes for OpenAPI schemas) ------

class PortfolioResponse(ToolResponse[PortfolioAllocation]):
    tool: ToolName = "portfolio"


class SimulationResponse(ToolResponse[SimulationResult]):
    tool: ToolName = "simulation"


class StockResponse(ToolResponse[StockQuote]):
    tool: ToolName = "stock"


class RebalanceResponse(ToolResponse[RebalanceResult]):
    tool: ToolName = "rebalance"


def error_envelope(tool: ToolName, message: str) -> dict[str, Any]:
    return {"tool": tool, "success": False, "data": None, "error": message}


def success_envelope(tool: ToolName, data: Any) -> dict[str, Any]:
    return {"tool": tool, "success": True, "data": data, "error": None}
