from pydantic import BaseModel
from typing import Optional, List, Literal


class InsightRequest(BaseModel):
    postcode: str
    role: Literal["resident", "business_owner", "council"]
    business_type: Optional[Literal["salon", "cafe", "gym"]] = None


class GuidedQA(BaseModel):
    question: str
    answer: str


class BusinessFactors(BaseModel):
    competitor_count: int
    footfall_index: int
    income_bracket: str
    transport_stops: int


class ResidentFactors(BaseModel):
    crime_rate: str
    nhs_distance_km: float
    bus_reliability_pct: int
    deprivation_index: int


class CouncilFactors(BaseModel):
    planning_applications: int
    deprivation_index: int
    active_services: int
    population_density: str


class BusinessInsightResponse(BaseModel):
    postcode: str
    role: str
    viability_score: int
    label: str
    factors: BusinessFactors
    recommendation: str
    insights: List[str]
    guided_qa: List[GuidedQA]
    lat: float
    lng: float
    area: str


class ResidentInsightResponse(BaseModel):
    postcode: str
    role: str
    safety_score: int
    label: str
    factors: ResidentFactors
    insights: List[str]
    guided_qa: List[GuidedQA]
    lat: float
    lng: float
    area: str


class CouncilInsightResponse(BaseModel):
    postcode: str
    role: str
    service_gap_score: int
    label: str
    factors: CouncilFactors
    insights: List[str]
    guided_qa: List[GuidedQA]
    lat: float
    lng: float
    area: str
