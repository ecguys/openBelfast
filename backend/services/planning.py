import os
import json
import requests
from bs4 import BeautifulSoup

_PLANNING_URL = "https://planningregister.planningsystemni.gov.uk/simple-search"

# Mock fallback types/statuses used when the live register is unreachable
_MOCK_TYPES = [
    "Residential Extension",
    "Change of Use (Commercial)",
    "New Build Residential",
    "Renovation / Refurbishment",
    "Commercial Development",
    "Community Facility",
    "Infrastructure / Utilities",
]
_MOCK_STATUSES = ["Approved", "Pending", "Approved", "Refused", "Pending"]


def _mock_applications(postcode: str):
    """Return deterministic mock planning applications from postcodes.json."""
    base = os.path.join(os.path.dirname(__file__), "..", "mock_data")
    with open(os.path.join(base, "postcodes.json")) as f:
        postcodes = json.load(f)

    pc = postcode.upper().strip()
    pd = postcodes.get(pc, {})
    count = pd.get("planning_applications", 0)

    return [
        {
            "reference": f"LA04/2024/{1042 + i}",
            "title": _MOCK_TYPES[i % len(_MOCK_TYPES)],
            "status": _MOCK_STATUSES[i % len(_MOCK_STATUSES)],
            "submitted": f"2024-{((i * 2) % 12) + 1:02d}-{((i * 5) % 28) + 1:02d}",
            "area_sqm": 45 + i * 30,
            "source": "mock",
        }
        for i in range(count)
    ]


def _extract_hidden_fields(soup):
    return {
        tag["name"]: tag.get("value", "")
        for tag in soup.find_all("input", type="hidden")
        if tag.get("name")
    }


def _scrape_live(postcode: str):
    """Attempt to scrape the NI Planning Register. Raises on any failure."""
    session = requests.Session()
    r1 = session.get(_PLANNING_URL, timeout=8)
    r1.raise_for_status()
    soup1 = BeautifulSoup(r1.text, "html.parser")

    payload = {
        **_extract_hidden_fields(soup1),
        "searchCriteria.simpleSearchString": postcode,
        "searchCriteria.searchType": "Application",
        "simpleSearchForm:searchButton": "Search",
    }
    r2 = session.post(_PLANNING_URL, data=payload, timeout=10)
    r2.raise_for_status()
    soup2 = BeautifulSoup(r2.text, "html.parser")

    applications = []
    for item in soup2.select(".search-result"):
        title = item.select_one(".search-result-title")
        ref = item.select_one(".search-result-ref")
        if title and ref:
            applications.append({
                "reference": ref.get_text(strip=True),
                "title": title.get_text(strip=True),
                "source": "live",
            })

    return applications


def get_planning_by_postcode(postcode: str):
    postcode = postcode.upper().strip()

    try:
        applications = _scrape_live(postcode)
        source = "live"
    except Exception:
        # Live register unreachable or changed — fall back to mock data
        applications = _mock_applications(postcode)
        source = "mock"

    return {
        "postcode": postcode,
        "count": len(applications),
        "source": source,
        "applications": applications,
    }
