"""Stock quote service using the Yahoo Finance chart API directly."""
from __future__ import annotations

import requests

from app.utils.helpers import (
    ValidationError,
    logger,
    round_money,
    round_percent,
    validate_ticker,
)

_CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart/{ticker}"
_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json",
}
_TIMEOUT_SECONDS = 10


class StockServiceError(RuntimeError):
    """Raised when the upstream data source fails or returns nothing useful."""


def get_stock_quote(ticker: str) -> dict:
    symbol = validate_ticker(ticker)

    url = _CHART_URL.format(ticker=symbol)
    try:
        resp = requests.get(url, headers=_HEADERS, timeout=_TIMEOUT_SECONDS)
        resp.raise_for_status()
        payload = resp.json()
    except requests.exceptions.Timeout:
        raise StockServiceError(f"Request timed out fetching data for '{symbol}'")
    except requests.exceptions.HTTPError as exc:
        raise StockServiceError(
            f"Yahoo Finance returned HTTP {exc.response.status_code} for '{symbol}'"
        )
    except Exception as exc:
        logger.error("Yahoo Finance fetch error for %s: %s", symbol, exc)
        raise StockServiceError("Failed to fetch stock data") from exc

    try:
        result = payload["chart"]["result"]
    except (KeyError, TypeError):
        raise StockServiceError(f"Unexpected response structure for '{symbol}'")

    if not result:
        error_detail = payload.get("chart", {}).get("error") or {}
        raise StockServiceError(
            error_detail.get("description") or f"No data found for ticker '{symbol}'"
        )

    meta = result[0].get("meta", {})

    price: float | None = None
    for key in ("regularMarketPrice", "chartPreviousClose"):
        pass

    price = meta.get("regularMarketPrice")
    previous_close = meta.get("chartPreviousClose") or meta.get("previousClose")
    currency = meta.get("currency")
    name = meta.get("shortName") or meta.get("longName") or symbol

    if price is None:
        raise StockServiceError(f"No price data available for ticker '{symbol}'")

    price = float(price)
    previous_close = float(previous_close) if previous_close else price

    change = price - previous_close
    change_percent = (change / previous_close * 100.0) if previous_close else 0.0

    return {
        "ticker": symbol,
        "price": round_money(price),
        "previous_close": round_money(previous_close),
        "change": round_money(change),
        "change_percent": round_percent(change_percent),
        "currency": currency,
        "name": name,
    }


__all__ = ["get_stock_quote", "StockServiceError", "ValidationError"]
