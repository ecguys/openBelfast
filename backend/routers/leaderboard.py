from fastapi import APIRouter, Query
from typing import Optional
from services.scoring import (
    load_mock_data,
    compute_business_viability,
    compute_resident_safety,
    compute_council_service_gap,
)

router = APIRouter()


@router.get("/leaderboard")
def get_leaderboard(
    role: str = Query(..., description="resident | business_owner | council"),
    business_type: Optional[str] = Query(None),
):
    postcodes, businesses, _ = load_mock_data()
    results = []

    for postcode, pd in postcodes.items():
        entry = {
            "postcode": postcode,
            "area": pd["area"],
            "lat": pd["lat"],
            "lng": pd["lng"],
            "income_bracket": pd["income_bracket"],
            "population_density": pd["population_density"],
        }

        if role == "business_owner":
            bt = business_type or "salon"
            count = businesses.get(postcode, {}).get(bt, 0)
            score, label = compute_business_viability(pd, count)
            entry.update({
                "score": score,
                "label": label,
                "competitor_count": count,
                "footfall_index": pd["footfall_index"],
                "transport_stops": pd["transport_stops"],
            })

        elif role == "resident":
            score, label = compute_resident_safety(pd)
            entry.update({
                "score": score,
                "label": label,
                "crime_rate": pd["crime_rate"],
                "nhs_distance_km": pd["nhs_distance_km"],
                "bus_reliability_pct": pd["bus_reliability_pct"],
                "deprivation_index": pd["deprivation_index"],
            })

        elif role == "council":
            score, label = compute_council_service_gap(pd)
            entry.update({
                "score": score,
                "label": label,
                "deprivation_index": pd["deprivation_index"],
                "active_services": pd["active_services"],
                "planning_applications": pd["planning_applications"],
            })

        else:
            continue

        results.append(entry)

    # Council: highest gap = most urgent (descending)
    # Resident / Business: highest score = best (descending)
    results.sort(key=lambda x: x["score"], reverse=True)

    return {
        "role": role,
        "business_type": business_type,
        "count": len(results),
        "rankings": results,
    }
