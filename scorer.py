"""
scorer.py — Intelligent Decision Engine for ExtrusionAI

Ranks troubleshooting solutions using:
  1. Parameter anomaly scoring (which parameters are out of range / extreme)
  2. Adaptive self-learning scores (success_count / fail_count from DB)

Final score = base_weight + parameter_score + success_rate
"""

from typing import List, Any
import logging

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────
#  Parameter → Keyword Signal Map
#
#  Defines which machine parameter anomalies should boost which
#  solution keywords. Matching is done by scanning the solution
#  description/details for these keywords (case-insensitive).
# ─────────────────────────────────────────────────────────────────
PARAMETER_SIGNALS = {
    # High pressure / overpacking
    "high_pressure": {
        "condition": lambda p: (p.get("extrusion_pressure") or 0) > 180,
        "keywords": ["pressure", "injection pressure", "packing", "flash", "overpacking", "clamp"],
        "boost": 0.35,
    },
    # Low melt temperature → flow issues
    "low_melt_temp": {
        "condition": lambda p: (p.get("melt_temperature") or 999) < 180,
        "keywords": ["temperature", "melt temp", "flow", "incomplete fill", "short shot", "cold"],
        "boost": 0.35,
    },
    # Very high melt temperature → degradation / burn
    "high_melt_temp": {
        "condition": lambda p: (p.get("melt_temperature") or 0) > 270,
        "keywords": ["temperature", "burn", "degradation", "purge", "reduce", "barrel"],
        "boost": 0.35,
    },
    # High screw speed → shear heating / melt fracture
    "high_screw_speed": {
        "condition": lambda p: (p.get("screw_speed") or 0) > 100,
        "keywords": ["screw speed", "shear", "melt fracture", "sharkskin", "rpm", "reduce speed"],
        "boost": 0.30,
    },
    # High regrind → contamination / bubbles
    "high_regrind": {
        "condition": lambda p: (p.get("regrind_percentage") or 0) > 25,
        "keywords": ["regrind", "contamination", "moisture", "bubbles", "dry", "material"],
        "boost": 0.30,
    },
    # Low die temperature → surface defects
    "low_die_temp": {
        "condition": lambda p: (p.get("die_temperature") or 999) < 170,
        "keywords": ["die temperature", "die temp", "surface", "streaks", "lines", "die"],
        "boost": 0.25,
    },
    # Short cooling time → warpage / dimensional issues
    "short_cooling": {
        "condition": lambda p: (p.get("cooling_time") or 999) < 10,
        "keywords": ["cooling", "cool time", "warpage", "warp", "ejection", "dimensional"],
        "boost": 0.25,
    },
    # PVC / PET material sensitivity
    "heat_sensitive_material": {
        "condition": lambda p: str(p.get("material_type", "")).upper() in ("PVC", "PET"),
        "keywords": ["temperature", "moisture", "dry", "heat", "degradation", "burn"],
        "boost": 0.20,
    },
}


def _compute_parameter_score(solution_text: str, machine_parameters: dict) -> float:
    """
    Score a solution based on how well it matches detected parameter anomalies.
    Returns a value between 0.0 and ~1.2.
    """
    score = 0.0
    text_lower = solution_text.lower()

    for signal_name, signal in PARAMETER_SIGNALS.items():
        try:
            if signal["condition"](machine_parameters):
                # Check if this solution's text mentions any related keywords
                if any(kw in text_lower for kw in signal["keywords"]):
                    score += signal["boost"]
                    logger.debug(
                        "Signal '%s' matched solution text — boost +%.2f",
                        signal_name, signal["boost"]
                    )
        except Exception:
            pass  # Malformed parameter values: skip signal

    return score


def _compute_success_rate(solution: Any) -> float:
    """
    Compute adaptive success rate from the solution's learning counts.
    Returns 0.0–1.0.
    """
    success = getattr(solution, "success_count", 0) or 0
    fail = getattr(solution, "fail_count", 0) or 0
    return success / (success + fail + 1)  # Laplace smoothing


def rank_solutions(solutions: List[Any], machine_parameters: dict) -> List[Any]:
    """
    Re-rank solutions using combined scoring:
      final_score = base_weight + parameter_score + success_rate

    Returns the same solution objects sorted from highest to lowest score.
    Step orders are NOT re-written here; the caller is responsible for
    re-assigning step_order if needed.
    """
    if not solutions:
        return solutions

    scored = []
    for sol in solutions:
        base_weight = 1.0
        sol_text = f"{getattr(sol, 'description', '')} {getattr(sol, 'details', '') or ''}"
        parameter_score = _compute_parameter_score(sol_text, machine_parameters)
        success_rate = _compute_success_rate(sol)
        final_score = base_weight + parameter_score + success_rate

        scored.append((final_score, sol))
        logger.info(
            "Solution [id=%s] '%s...' — param_score=%.2f success_rate=%.2f final=%.2f",
            getattr(sol, "id", "?"),
            getattr(sol, "description", "")[:40],
            parameter_score,
            success_rate,
            final_score,
        )

    # Sort descending by score
    scored.sort(key=lambda x: x[0], reverse=True)
    ranked = [sol for _score, sol in scored]

    # Re-assign step_order to reflect new ranking
    for idx, sol in enumerate(ranked, start=1):
        sol.step_order = idx

    return ranked
