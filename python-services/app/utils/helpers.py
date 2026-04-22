"""Shared validation + formatting helpers used by service modules."""
from __future__ import annotations

import logging
import re

logger = logging.getLogger("ai-wealth.python-service")

_TICKER_RE = re.compile(r"^[A-Z0-9][A-Z0-9.\-]{0,14}$")

VALID_RISK_LEVELS = ("low", "medium", "high")


class ValidationError(ValueError):
    """Raised when user-provided input fails semantic validation."""


def validate_positive_number(value: float, field: str) -> float:
    if value is None:
        raise ValidationError(f"{field} is required")
    try:
        num = float(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field} must be a number") from exc
    if num <= 0:
        raise ValidationError(f"{field} must be greater than 0")
    return num


def validate_non_negative_number(value: float, field: str) -> float:
    try:
        num = float(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field} must be a number") from exc
    if num < 0:
        raise ValidationError(f"{field} must be >= 0")
    return num


def validate_risk(risk: str) -> str:
    if not risk or not isinstance(risk, str):
        raise ValidationError("risk is required")
    normalized = risk.strip().lower()
    if normalized not in VALID_RISK_LEVELS:
        raise ValidationError(
            f"risk must be one of: {', '.join(VALID_RISK_LEVELS)}"
        )
    return normalized


def validate_ticker(ticker: str) -> str:
    if not ticker or not isinstance(ticker, str):
        raise ValidationError("ticker is required")
    normalized = ticker.strip().upper()
    if not _TICKER_RE.match(normalized):
        raise ValidationError("ticker has an invalid format")
    return normalized


def round_money(value: float, digits: int = 2) -> float:
    return round(float(value), digits)


def round_percent(value: float, digits: int = 2) -> float:
    return round(float(value), digits)
