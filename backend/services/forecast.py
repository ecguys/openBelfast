from typing import Dict, List


def forecast_2036(postcode_data: Dict) -> Dict:
    current_safety: int = postcode_data.get("safety_score", 50)
    current_viability: int = postcode_data.get("footfall_index", 50)
    planning_count: int = postcode_data.get("planning_applications", 0)
    deprivation_index: int = postcode_data.get("deprivation_index", 5)
    years: int = 10

    planning_boost: float = planning_count * 0.8
    deprivation_drag: float = max(0, deprivation_index - 5) * 0.5 * years

    projected_safety: int = min(100, max(0, round(
        current_safety + planning_boost - deprivation_drag
    )))
    projected_viability: int = min(100, max(0, round(
        current_viability + planning_boost - (deprivation_drag * 0.5)
    )))

    trend: str = "Improving" if projected_safety > current_safety else "Declining"

    trend_drivers: List[str] = [
        f"{planning_count} planning applications driving growth",
        f"Deprivation index at {deprivation_index} — "
        f"{'improving' if deprivation_index < 5 else 'needs investment'}",
        f"Projected change: {projected_safety - current_safety:+d} points by 2036",
    ]

    return {
        "current_safety_score": current_safety,
        "projected_safety_2036": projected_safety,
        "current_viability_score": current_viability,
        "projected_viability_2036": projected_viability,
        "trend": trend,
        "trend_drivers": trend_drivers,
    }
