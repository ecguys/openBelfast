import json
import os
from typing import Dict, List, Tuple


def load_mock_data():
    base = os.path.join(os.path.dirname(__file__), "..", "mock_data")
    with open(os.path.join(base, "postcodes.json")) as f:
        postcodes = json.load(f)
    with open(os.path.join(base, "businesses.json")) as f:
        businesses = json.load(f)
    with open(os.path.join(base, "services.json")) as f:
        services = json.load(f)
    return postcodes, businesses, services


INCOME_SCORES = {
    "high": 100,
    "medium-high": 80,
    "medium": 60,
    "low-medium": 40,
    "low": 20,
}

CRIME_SCORES = {
    "very-low": 100,
    "low": 80,
    "moderate": 50,
    "high": 20,
    "very-high": 5,
}


def _competitor_score(count: int) -> int:
    mapping = {0: 100, 1: 85, 2: 70, 3: 55, 4: 40}
    return mapping.get(count, 20)


def _transport_score(stops: int) -> int:
    if stops >= 7:
        return 100
    if stops >= 6:
        return 90
    if stops >= 5:
        return 80
    if stops >= 4:
        return 70
    if stops >= 3:
        return 55
    if stops >= 2:
        return 40
    if stops >= 1:
        return 20
    return 0


def _nhs_score(km: float) -> int:
    if km <= 0.5:
        return 100
    if km <= 1.0:
        return 85
    if km <= 1.5:
        return 70
    if km <= 2.0:
        return 50
    if km <= 2.5:
        return 35
    return 20


def _deprivation_to_safety(idx: int) -> int:
    if idx <= 2:
        return 100
    if idx <= 4:
        return 80
    if idx <= 6:
        return 60
    if idx <= 8:
        return 40
    return 20


def _viability_label(score: int) -> str:
    if score >= 85:
        return "Excellent"
    if score >= 65:
        return "Good"
    if score >= 45:
        return "Moderate"
    return "Poor"


def _safety_label(score: int) -> str:
    if score >= 75:
        return "Very Safe"
    if score >= 60:
        return "Safe"
    if score >= 40:
        return "Moderate Risk"
    return "High Risk"


def _service_gap_label(score: int) -> str:
    if score >= 70:
        return "Critically Underserved"
    if score >= 50:
        return "Underserved"
    if score >= 30:
        return "Partially Served"
    return "Well Served"


def compute_business_viability(postcode_data: Dict, competitor_count: int) -> Tuple[int, str]:
    c = _competitor_score(competitor_count)
    f = postcode_data["footfall_index"]
    i = INCOME_SCORES.get(postcode_data["income_bracket"], 50)
    t = _transport_score(postcode_data["transport_stops"])
    score = int(c * 0.30 + f * 0.30 + i * 0.25 + t * 0.15)
    return score, _viability_label(score)


def compute_resident_safety(postcode_data: Dict) -> Tuple[int, str]:
    cr = CRIME_SCORES.get(postcode_data["crime_rate"], 50)
    nhs = _nhs_score(postcode_data["nhs_distance_km"])
    bus = postcode_data["bus_reliability_pct"]
    dep = _deprivation_to_safety(postcode_data["deprivation_index"])
    score = int(cr * 0.35 + nhs * 0.25 + bus * 0.25 + dep * 0.15)
    return score, _safety_label(score)


def compute_council_service_gap(postcode_data: Dict) -> Tuple[int, str]:
    dep_gap = postcode_data["deprivation_index"] * 10
    services_gap = max(0, 100 - postcode_data["active_services"] * 20)
    apps_gap = max(0, 100 - postcode_data["planning_applications"] * 15)
    density_score = {"high": 80, "medium": 50, "low": 30}.get(
        postcode_data["population_density"], 50
    )
    score = int(dep_gap * 0.40 + services_gap * 0.30 + apps_gap * 0.15 + density_score * 0.15)
    return score, _service_gap_label(score)


def generate_business_insights(postcode_data: Dict, competitor_count: int, business_type: str) -> List[str]:
    footfall = postcode_data["footfall_index"]
    income = postcode_data["income_bracket"]
    stops = postcode_data["transport_stops"]

    footfall_desc = "High" if footfall > 70 else "Moderate" if footfall > 50 else "Low"
    income_desc = (
        "Above-average" if income in ["high", "medium-high"] else "Below-average"
    )

    return [
        f"{competitor_count} competing {business_type}(s) within 500m",
        f"{footfall_desc} footfall area — {footfall}/100 footfall index",
        f"{income_desc} household income ({income.replace('-', ' ')}) in this postcode",
        f"{stops} public transport stop(s) within 400m",
    ]


def generate_business_qa(postcode_data: Dict, competitor_count: int) -> List[Dict]:
    footfall = postcode_data["footfall_index"]
    stops = postcode_data["transport_stops"]
    income = postcode_data["income_bracket"]
    apps = postcode_data["planning_applications"]

    return [
        {
            "question": "Is foot traffic high here?",
            "answer": (
                f"{'Yes' if footfall > 60 else 'No'} — footfall index is {footfall}/100. "
                f"{'Strong daily footfall from' if footfall > 60 else 'Limited footfall with'} "
                f"{stops} nearby transport stop(s)."
            ),
        },
        {
            "question": "Are there many competitors?",
            "answer": (
                f"There are {competitor_count} direct competitor(s) within 500m. "
                f"{'Competition is manageable.' if competitor_count <= 2 else 'The market is competitive — differentiation is key.'}"
            ),
        },
        {
            "question": "Can customers afford my service?",
            "answer": (
                f"Income bracket here is {income.replace('-', ' ')}. "
                f"{'Residents typically have strong spending power.' if income in ['high', 'medium-high'] else 'Price sensitivity may be a factor — consider value-focused pricing.'}"
            ),
        },
        {
            "question": "Is this area growing?",
            "answer": (
                f"There are {apps} active planning application(s) in this postcode. "
                f"{'Active development suggests strong area growth.' if apps >= 3 else 'Development activity is currently limited.'}"
            ),
        },
    ]


def generate_resident_insights(postcode_data: Dict) -> List[str]:
    crime = postcode_data["crime_rate"]
    nhs = postcode_data["nhs_distance_km"]
    bus = postcode_data["bus_reliability_pct"]
    dep = postcode_data["deprivation_index"]

    dep_label = "low" if dep <= 3 else "moderate" if dep <= 6 else "high"

    return [
        f"Crime rate is {crime.replace('-', ' ')} for this area",
        f"Nearest NHS service is {nhs}km away",
        f"Bus reliability is {bus}% in this area",
        f"Deprivation index: {dep}/10 ({dep_label})",
    ]


def generate_resident_qa(postcode_data: Dict) -> List[Dict]:
    crime = postcode_data["crime_rate"]
    nhs = postcode_data["nhs_distance_km"]
    bus = postcode_data["bus_reliability_pct"]
    dep = postcode_data["deprivation_index"]

    return [
        {
            "question": "Is this area safe?",
            "answer": (
                f"Crime rate is {crime.replace('-', ' ')}. "
                f"{'One of the safer areas in Belfast — low incident reports.' if crime in ['very-low', 'low'] else 'Exercise normal precautions — crime rates are above average.' if crime == 'moderate' else 'This area has elevated crime rates — stay aware of surroundings.'}"
            ),
        },
        {
            "question": "How close are NHS services?",
            "answer": (
                f"The nearest NHS facility is {nhs}km away. "
                f"{'Excellent — healthcare is within easy walking distance.' if nhs <= 1.0 else 'Reasonable access — a short bus or cycle ride.' if nhs <= 2.0 else 'Healthcare requires a longer journey — plan ahead for appointments.'}"
            ),
        },
        {
            "question": "Is public transport reliable?",
            "answer": (
                f"Bus services run at {bus}% reliability. "
                f"{'Highly dependable for daily commuting.' if bus >= 80 else 'Acceptable — occasional delays expected.' if bus >= 65 else 'Transport reliability is a concern — consider alternatives.'}"
            ),
        },
        {
            "question": "What is the deprivation level?",
            "answer": (
                f"Deprivation index is {dep}/10. "
                f"{'A prosperous, well-resourced area with strong local amenities.' if dep <= 3 else 'Moderate deprivation — some resource gaps but generally adequate.' if dep <= 6 else 'High deprivation — limited local resources and support services.'}"
            ),
        },
    ]


def generate_council_insights(postcode_data: Dict) -> List[str]:
    dep = postcode_data["deprivation_index"]
    services = postcode_data["active_services"]
    apps = postcode_data["planning_applications"]
    density = postcode_data["population_density"]

    dep_action = "intervention needed" if dep >= 7 else "monitor closely" if dep >= 5 else "within acceptable range"

    return [
        f"Deprivation index: {dep}/10 — {dep_action}",
        f"{services} active council service(s) currently operating in this area",
        f"{apps} planning application(s) in the last 12 months",
        f"Population density is {density} — {'high demand for services' if density == 'high' else 'moderate demand for services'}",
    ]


def generate_council_qa(postcode_data: Dict) -> List[Dict]:
    dep = postcode_data["deprivation_index"]
    services = postcode_data["active_services"]
    apps = postcode_data["planning_applications"]
    density = postcode_data["population_density"]

    return [
        {
            "question": "Is this area deprived?",
            "answer": (
                f"Deprivation index is {dep}/10. "
                f"{'High deprivation — this area should be prioritised for resource allocation.' if dep >= 7 else 'Moderate deprivation levels — targeted support recommended.' if dep >= 5 else 'Low deprivation relative to other Belfast areas.'}"
            ),
        },
        {
            "question": "Are council services adequate?",
            "answer": (
                f"There are {services} active service(s) operating here. "
                f"{'Critical service gaps identified — urgent provision needed.' if services <= 1 else 'Significant service gaps present — expansion recommended.' if services <= 2 else 'Some service gaps — consider supplementary provision.' if services <= 3 else 'Reasonable service coverage in this area.'}"
            ),
        },
        {
            "question": "Is development activity occurring?",
            "answer": (
                f"{apps} planning application(s) filed recently. "
                f"{'Active development pipeline — coordinate service delivery planning.' if apps >= 4 else 'Moderate development activity — monitor for service demand.' if apps >= 2 else 'Limited development activity — area may need regeneration investment.'}"
            ),
        },
        {
            "question": "What is the population pressure?",
            "answer": (
                f"Population density is {density}. "
                f"{'High density demands strong, consistent service provision — gaps will be felt acutely.' if density == 'high' else 'Moderate population — standard service provision applies with some flex capacity.'}"
            ),
        },
    ]
