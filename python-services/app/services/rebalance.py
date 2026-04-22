"""Portfolio rebalance engine.

Given a user's current allocation (percent per asset) and a target risk
level, compute:
    - the target allocation for that risk
    - drift = current - target per asset
    - a deterministic list of rebalance actions (reduce / increase / hold)
    - a human-readable summary and risk note

All logic is rule-based and testable — no randomness, no ML.
"""
from __future__ import annotations

from app.services.portfolio import ALLOCATION_TABLE
from app.utils.helpers import ValidationError, round_percent, validate_risk

# Absolute drift below this (in percentage points) is treated as "on target".
_HOLD_THRESHOLD_PCT = 2.0

_RISK_NOTES: dict[str, str] = {
    "low": "Favors capital preservation; drift toward equity/crypto should be corrected promptly.",
    "medium": "Balanced profile; small drifts are acceptable between rebalancing cycles.",
    "high": "Growth-oriented; expect larger equity swings, rebalance on meaningful drift.",
}


def _validate_current(current) -> dict[str, float]:
    if not isinstance(current, dict) or not current:
        raise ValidationError("current must be a non-empty object of {asset: percent}")

    cleaned: dict[str, float] = {}
    for asset, value in current.items():
        if not isinstance(asset, str) or not asset.strip():
            raise ValidationError("current keys must be non-empty asset names")
        try:
            pct = float(value)
        except (TypeError, ValueError) as exc:
            raise ValidationError(
                f"current['{asset}'] must be a number"
            ) from exc
        if pct < 0:
            raise ValidationError(f"current['{asset}'] must be >= 0")
        cleaned[asset.strip().lower()] = pct

    total = sum(cleaned.values())
    if not (98.0 <= total <= 102.0):
        raise ValidationError(
            f"current allocation must sum to ~100 (got {round_percent(total)})"
        )

    return cleaned


def _describe_action(asset: str, delta: float) -> dict:
    """`delta` = current - target. Positive => we hold too much of the asset."""
    abs_delta = abs(delta)
    if abs_delta < _HOLD_THRESHOLD_PCT:
        return {"asset": asset, "action": "hold", "by_percent": round_percent(abs_delta)}
    action = "reduce" if delta > 0 else "increase"
    return {"asset": asset, "action": action, "by_percent": round_percent(abs_delta)}


def _summary_text(actions: list[dict], risk: str) -> str:
    moves = [a for a in actions if a["action"] != "hold"]
    if not moves:
        return f"Portfolio is already aligned with the {risk}-risk target."

    parts = [
        f"{a['action']} {a['asset']} by {a['by_percent']:.2f}%"
        for a in moves
    ]
    return f"Rebalance toward {risk}-risk target: " + ", ".join(parts) + "."


def rebalance_portfolio(current: dict, risk: str) -> dict:
    risk_normalized = validate_risk(risk)
    target = {k: float(v) for k, v in ALLOCATION_TABLE[risk_normalized].items()}
    current_clean = _validate_current(current)

    # Union of asset classes so drift is reported for every relevant bucket
    assets = sorted(set(target) | set(current_clean))

    drift: dict[str, float] = {}
    actions: list[dict] = []
    current_filled: dict[str, float] = {}
    target_filled: dict[str, float] = {}

    for asset in assets:
        cur = current_clean.get(asset, 0.0)
        tgt = target.get(asset, 0.0)
        delta = cur - tgt
        current_filled[asset] = round_percent(cur)
        target_filled[asset] = round_percent(tgt)
        drift[asset] = round_percent(delta)
        actions.append(_describe_action(asset, delta))

    # Order actions: biggest adjustments first, then holds.
    actions.sort(key=lambda a: (a["action"] == "hold", -a["by_percent"]))

    return {
        "risk": risk_normalized,
        "current": current_filled,
        "target": target_filled,
        "drift": drift,
        "actions": actions,
        "summary": _summary_text(actions, risk_normalized),
        "risk_note": _RISK_NOTES[risk_normalized],
    }
