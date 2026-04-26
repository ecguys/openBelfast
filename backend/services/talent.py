from typing import Dict


def calculate_talent_score(postcode_data: Dict) -> Dict:
    broadband: int = postcode_data.get("broadband_speed_mbps", 50)
    coworking: int = postcode_data.get("coworking_spaces", 0)
    hospitality: int = postcode_data.get("hospitality_venues", 0)
    housing: int = postcode_data.get("affordable_housing_index", 50)
    employers: int = postcode_data.get("graduate_employers", 0)

    score: int = round(
        (min(broadband, 100) * 0.20)
        + (min(coworking * 15, 100) * 0.20)
        + (min(hospitality * 4, 100) * 0.20)
        + (housing * 0.25)
        + (min(employers * 12, 100) * 0.15)
    )

    if score >= 75:
        label = "Strong retention"
    elif score >= 50:
        label = "Moderate retention"
    else:
        label = "At risk of brain drain"

    area: str = postcode_data.get("area", "This area")

    return {
        "talent_score": score,
        "label": label,
        "factors": {
            "broadband_speed_mbps": broadband,
            "coworking_spaces": coworking,
            "hospitality_venues": hospitality,
            "affordable_housing_index": housing,
            "graduate_employers": employers,
        },
        "insight": (
            f"{area} scores {score}/100 for keeping young professionals in Belfast."
        ),
    }
