import json
import os
from typing import List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from models.schemas import InsightRequest
from services.forecast import forecast_2036
from services.talent import calculate_talent_score
from services.scoring import (
    load_mock_data,
    compute_business_viability,
    compute_resident_safety,
    compute_council_service_gap,
    generate_business_insights,
    generate_business_qa,
    generate_resident_insights,
    generate_resident_qa,
    generate_council_insights,
    generate_council_qa,
)


class CompareRequest(BaseModel):
    postcodes: List[str]
    role: str
    business_type: Optional[str] = None


def _load_signals() -> dict:
    path = os.path.join(os.path.dirname(__file__), "..", "mock_data", "signals.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)

router = APIRouter()

VALID_POSTCODES_MSG = "Try: BT1 1AA, BT9 5EW, BT14 6NR, BT4 3LJ, BT12 6AH"

VIABILITY_RECOMMENDATIONS = {
    "Excellent": "This area shows excellent potential for a {type}. Strong fundamentals across all indicators.",
    "Good": "This area shows good potential for a {type}. Conditions are favourable.",
    "Moderate": "This area has moderate potential for a {type}. Weigh the trade-offs carefully before committing.",
    "Poor": "This area has limited viability for a {type} at this time. Consider alternative locations.",
}


@router.post("/insights")
async def get_insights(request: InsightRequest):
    postcode = request.postcode.upper().strip()
    postcodes, businesses, _ = load_mock_data()

    if postcode not in postcodes:
        raise HTTPException(
            status_code=404,
            detail=f"Postcode '{postcode}' not found. {VALID_POSTCODES_MSG}",
        )

    pd = postcodes[postcode]

    if request.role == "business_owner":
        if not request.business_type:
            raise HTTPException(
                status_code=400,
                detail="business_type is required for the business_owner role",
            )
        btype = request.business_type
        competitor_count = businesses.get(postcode, {}).get(btype, 0)
        score, label = compute_business_viability(pd, competitor_count)
        rec = VIABILITY_RECOMMENDATIONS.get(label, "").format(type=btype)

        return {
            "postcode": postcode,
            "role": "business_owner",
            "viability_score": score,
            "label": label,
            "factors": {
                "competitor_count": competitor_count,
                "footfall_index": pd["footfall_index"],
                "income_bracket": pd["income_bracket"],
                "transport_stops": pd["transport_stops"],
            },
            "recommendation": rec,
            "insights": generate_business_insights(pd, competitor_count, btype),
            "guided_qa": generate_business_qa(pd, competitor_count),
            "lat": pd["lat"],
            "lng": pd["lng"],
            "area": pd["area"],
        }

    if request.role == "resident":
        score, label = compute_resident_safety(pd)
        return {
            "postcode": postcode,
            "role": "resident",
            "safety_score": score,
            "label": label,
            "factors": {
                "crime_rate": pd["crime_rate"],
                "nhs_distance_km": pd["nhs_distance_km"],
                "bus_reliability_pct": pd["bus_reliability_pct"],
                "deprivation_index": pd["deprivation_index"],
            },
            "insights": generate_resident_insights(pd),
            "guided_qa": generate_resident_qa(pd),
            "lat": pd["lat"],
            "lng": pd["lng"],
            "area": pd["area"],
        }

    if request.role == "council":
        score, label = compute_council_service_gap(pd)
        return {
            "postcode": postcode,
            "role": "council",
            "service_gap_score": score,
            "label": label,
            "factors": {
                "planning_applications": pd["planning_applications"],
                "deprivation_index": pd["deprivation_index"],
                "active_services": pd["active_services"],
                "population_density": pd["population_density"],
            },
            "insights": generate_council_insights(pd),
            "guided_qa": generate_council_qa(pd),
            "lat": pd["lat"],
            "lng": pd["lng"],
            "area": pd["area"],
        }

    raise HTTPException(status_code=400, detail="Invalid role")


# ── Feature 1: Belfast 2036 Forecast ─────────────────────────────────────────

@router.get("/forecast/{postcode}")
def get_forecast(postcode: str):
    postcode = postcode.upper().strip()
    postcodes, _, _ = load_mock_data()

    if postcode not in postcodes:
        raise HTTPException(
            status_code=404,
            detail=f"Postcode '{postcode}' not found. {VALID_POSTCODES_MSG}",
        )

    pd = postcodes[postcode]
    result = forecast_2036(pd)
    return {"postcode": postcode, "area": pd["area"], **result}


# ── Feature 2: Compare Postcodes ─────────────────────────────────────────────

@router.post("/compare")
def compare_postcodes(request: CompareRequest):
    if not request.postcodes or len(request.postcodes) > 3:
        raise HTTPException(
            status_code=400,
            detail="Provide between 1 and 3 postcodes.",
        )

    postcodes_map, businesses, _ = load_mock_data()
    results = []

    for raw_pc in request.postcodes:
        pc = raw_pc.upper().strip()
        if pc not in postcodes_map:
            raise HTTPException(
                status_code=404,
                detail=f"Postcode '{pc}' not found. {VALID_POSTCODES_MSG}",
            )
        pd = postcodes_map[pc]

        if request.role == "resident":
            score, label = compute_resident_safety(pd)
            factors = {
                "crime_rate": pd["crime_rate"],
                "nhs_distance_km": pd["nhs_distance_km"],
                "bus_reliability_pct": pd["bus_reliability_pct"],
                "deprivation_index": pd["deprivation_index"],
            }
        elif request.role == "business_owner":
            btype = request.business_type or "salon"
            count = businesses.get(pc, {}).get(btype, 0)
            score, label = compute_business_viability(pd, count)
            factors = {
                "competitor_count": count,
                "footfall_index": pd["footfall_index"],
                "income_bracket": pd["income_bracket"],
                "transport_stops": pd["transport_stops"],
            }
        elif request.role == "council":
            score, label = compute_council_service_gap(pd)
            factors = {
                "planning_applications": pd["planning_applications"],
                "deprivation_index": pd["deprivation_index"],
                "active_services": pd["active_services"],
                "population_density": pd["population_density"],
            }
        else:
            raise HTTPException(status_code=400, detail="Invalid role")

        results.append({
            "postcode": pc,
            "area": pd["area"],
            "score": score,
            "label": label,
            "factors": factors,
            "lat": pd["lat"],
            "lng": pd["lng"],
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    for i, r in enumerate(results):
        r["rank"] = i + 1

    return {"role": request.role, "results": results}


# ── Feature 3: Talent Retention Score ────────────────────────────────────────

@router.get("/talent/{postcode}")
def get_talent(postcode: str):
    postcode = postcode.upper().strip()
    postcodes, _, _ = load_mock_data()

    if postcode not in postcodes:
        raise HTTPException(
            status_code=404,
            detail=f"Postcode '{postcode}' not found. {VALID_POSTCODES_MSG}",
        )

    pd = postcodes[postcode]
    result = calculate_talent_score(pd)
    return {"postcode": postcode, "area": pd["area"], **result}


# ── Feature 4: Community Signals Feed ────────────────────────────────────────

@router.get("/signals/{postcode}")
def get_signals(postcode: str):
    postcode = postcode.upper().strip()
    postcodes, _, _ = load_mock_data()

    if postcode not in postcodes:
        raise HTTPException(
            status_code=404,
            detail=f"Postcode '{postcode}' not found. {VALID_POSTCODES_MSG}",
        )

    all_signals = _load_signals()
    signals = all_signals.get(postcode, [])
    signals_sorted = sorted(signals, key=lambda s: s.get("date", ""), reverse=True)

    return {
        "postcode": postcode,
        "area": postcodes[postcode]["area"],
        "count": len(signals_sorted),
        "signals": signals_sorted,
    }


# ── Feature 5: Investment Priority Map ───────────────────────────────────────

_DENSITY_SCORE = {"high": 30, "medium": 20, "low": 10}

_PRIORITY_LABELS = [
    (85, "Critical Priority"),
    (60, "High Priority"),
    (40, "Medium Priority"),
    (0,  "Low Priority"),
]

_RECOMMENDED_ACTIONS = {
    "BT14 6NR": "Priority social housing + new GP surgery",
    "BT12 6AH": "Youth services investment + employment schemes",
    "BT4 3LJ":  "Transport upgrades + community centre expansion",
    "BT1 1AA":  "Affordable housing provision + green-space access",
    "BT9 5EW":  "Maintain current service levels + monitor growth",
}


def _priority_label(score: int) -> str:
    for threshold, label in _PRIORITY_LABELS:
        if score >= threshold:
            return label
    return "Low Priority"


def _label_color(label: str) -> str:
    return {
        "Critical Priority": "red",
        "High Priority": "orange",
        "Medium Priority": "amber",
        "Low Priority": "green",
    }.get(label, "gray")


@router.get("/investment-map")
def get_investment_map():
    postcodes, _, _ = load_mock_data()
    results = []

    for pc, pd in postcodes.items():
        dep = pd["deprivation_index"]
        density_pts = _DENSITY_SCORE.get(pd["population_density"], 20)
        services = pd["active_services"]
        priority = (dep * 10) + density_pts - (services * 5)
        priority = min(100, max(0, priority))
        label = _priority_label(priority)

        safety, _ = compute_resident_safety(pd)
        projected = forecast_2036(pd)
        delta = projected["projected_safety_2036"] - safety
        impact_str = f"{delta:+d} points by 2036 with investment"

        results.append({
            "postcode": pc,
            "area": pd["area"],
            "investment_priority": priority,
            "label": label,
            "color": _label_color(label),
            "lat": pd["lat"],
            "lng": pd["lng"],
            "recommended_action": _RECOMMENDED_ACTIONS.get(pc, "Review service provision"),
            "estimated_2036_impact": impact_str,
        })

    results.sort(key=lambda x: x["investment_priority"], reverse=True)
    return results


