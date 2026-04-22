"""Compound-interest growth simulation.

Formula: Final = P * (1 + r)^t  (lump-sum)
    - `rate` is provided as a percent (e.g. 12 => 0.12)
    - `series` returns year-by-year projected value for charting

Optional SIP support (non-breaking):
    Pass `sip=<monthly_contribution>` to run a SIP calculation instead of
    lump-sum. Formula (future value of ordinary annuity, monthly compounded):
        FV = P*(1+r)^t + SIP * ((1+i)^n - 1) / i * (1+i)
"""
from __future__ import annotations

import math
from typing import Optional

from app.utils.helpers import (
    round_money,
    round_percent,
    validate_non_negative_number,
    validate_positive_number,
)


def _year_points(years: float) -> list[float]:
    whole = int(math.floor(years))
    points = [float(y) for y in range(whole + 1)]
    if years > whole:
        points.append(float(years))
    return points


def _lump_sum_value(principal: float, rate_decimal: float, years: float) -> float:
    return principal * math.pow(1 + rate_decimal, years)


def _sip_value(
    principal: float,
    rate_decimal: float,
    years: float,
    sip_monthly: float,
) -> float:
    lump = _lump_sum_value(principal, rate_decimal, years)
    if sip_monthly <= 0:
        return lump
    i = rate_decimal / 12.0
    n = years * 12.0
    if i == 0:
        annuity = sip_monthly * n
    else:
        annuity = sip_monthly * ((math.pow(1 + i, n) - 1) / i) * (1 + i)
    return lump + annuity


def _cagr(principal: float, final: float, years: float) -> float:
    if principal <= 0 or years <= 0:
        return 0.0
    return (math.pow(final / principal, 1.0 / years) - 1.0) * 100.0


def run_simulation(
    amount: float,
    years: float,
    rate: float,
    sip: Optional[float] = None,
) -> dict:
    principal = validate_positive_number(amount, "amount")
    years_val = validate_positive_number(years, "years")
    rate_val = validate_non_negative_number(rate, "rate")
    sip_val = 0.0
    if sip is not None:
        sip_val = validate_non_negative_number(sip, "sip")

    rate_decimal = rate_val / 100.0
    mode = "sip" if sip_val > 0 else "lump_sum"

    if mode == "sip":
        final_value = _sip_value(principal, rate_decimal, years_val, sip_val)
        total_invested = principal + sip_val * years_val * 12.0
        series = [
            {
                "year": round(y, 4),
                "value": round_money(
                    _sip_value(principal, rate_decimal, y, sip_val)
                ),
                "invested": round_money(principal + sip_val * y * 12.0),
            }
            for y in _year_points(years_val)
        ]
    else:
        final_value = _lump_sum_value(principal, rate_decimal, years_val)
        total_invested = principal
        series = [
            {
                "year": round(y, 4),
                "value": round_money(_lump_sum_value(principal, rate_decimal, y)),
                "invested": round_money(principal),
            }
            for y in _year_points(years_val)
        ]

    growth = final_value - total_invested
    cagr_echo = round_percent(_cagr(total_invested, final_value, years_val))

    assumptions = [
        "Returns compound annually" if mode == "lump_sum" else "Returns compound monthly on SIP",
        "Rate is the annual nominal return (percent)",
        "Taxes, fees, and inflation are not modeled",
        "No withdrawals during the horizon",
    ]

    return {
        "mode": mode,
        "amount": round_money(principal),
        "years": years_val,
        "rate": rate_val,
        "sip": round_money(sip_val) if sip_val > 0 else 0.0,
        "final": round_money(final_value),
        "total_invested": round_money(total_invested),
        "growth": round_money(growth),
        "cagr_percent": cagr_echo,
        "series": series,
        "assumptions": assumptions,
    }
