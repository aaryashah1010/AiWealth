"""Portfolio allocation service.

Deterministic, rule-based asset allocation keyed off risk level.
Returns richer metadata (rationale, risk_score, expected_return_percent,
assumptions) alongside the backward-compatible allocation + breakdown.
"""
from __future__ import annotations

from app.utils.helpers import (
    round_money,
    round_percent,
    validate_positive_number,
    validate_risk,
)

# Allocation table in percent. Each row must sum to 100.
ALLOCATION_TABLE: dict[str, dict[str, float]] = {
    "low":    {"equity": 25.0, "bonds": 65.0, "crypto": 5.0,  "cash": 5.0},
    "medium": {"equity": 55.0, "bonds": 30.0, "crypto": 10.0, "cash": 5.0},
    "high":   {"equity": 75.0, "bonds": 10.0, "crypto": 10.0, "cash": 5.0},
}

# Long-run nominal expected annual return per asset class (percent).
# Rule-based estimates used purely to synthesise a portfolio-level figure.
_EXPECTED_RETURNS: dict[str, float] = {
    "equity": 11.0,
    "bonds": 6.5,
    "crypto": 15.0,
    "cash": 4.0,
}

_RISK_SCORES: dict[str, int] = {"low": 2, "medium": 5, "high": 8}

_RATIONALES: dict[str, str] = {
    "low": (
        "Bond-heavy allocation for capital preservation with modest growth "
        "exposure via equities and a small speculative sleeve."
    ),
    "medium": (
        "Balanced allocation tilted towards equities for long-term growth, "
        "cushioned by high-grade bonds and a small crypto allocation."
    ),
    "high": (
        "Growth-oriented allocation concentrated in equities and crypto "
        "with a minimal fixed-income and cash buffer."
    ),
}

_ASSUMPTIONS: list[str] = [
    "Long-term holding horizon (>= 3 years)",
    "Rebalance periodically to target weights",
    "Returns are illustrative, not guaranteed",
    "Cash sleeve covers short-term liquidity",
]


def _expected_portfolio_return(allocation: dict[str, float]) -> float:
    weighted = sum(
        (pct / 100.0) * _EXPECTED_RETURNS.get(asset, 0.0)
        for asset, pct in allocation.items()
    )
    return round_percent(weighted)


def build_portfolio(amount: float, risk: str) -> dict:
    amt = validate_positive_number(amount, "amount")
    risk_normalized = validate_risk(risk)

    allocation = ALLOCATION_TABLE[risk_normalized]

    breakdown = {
        asset: round_money(amt * (pct / 100.0))
        for asset, pct in allocation.items()
    }

    return {
        "amount": round_money(amt),
        "risk": risk_normalized,
        "allocation": {k: round_percent(v) for k, v in allocation.items()},
        "breakdown": breakdown,
        "expected_return_percent": _expected_portfolio_return(allocation),
        "risk_score": _RISK_SCORES[risk_normalized],
        "rationale": _RATIONALES[risk_normalized],
        "assumptions": _ASSUMPTIONS,
    }
