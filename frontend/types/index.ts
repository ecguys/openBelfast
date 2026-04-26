export type Role = "resident" | "business_owner" | "council";
export type BusinessType = "salon" | "cafe" | "gym";

export interface GuidedQAItem {
  question: string;
  answer: string;
}

export interface InsightRequest {
  postcode: string;
  role: Role;
  business_type?: BusinessType;
}

export interface BusinessFactors {
  competitor_count: number;
  footfall_index: number;
  income_bracket: string;
  transport_stops: number;
}

export interface ResidentFactors {
  crime_rate: string;
  nhs_distance_km: number;
  bus_reliability_pct: number;
  deprivation_index: number;
}

export interface CouncilFactors {
  planning_applications: number;
  deprivation_index: number;
  active_services: number;
  population_density: string;
}

export interface BusinessInsightResponse {
  postcode: string;
  role: "business_owner";
  viability_score: number;
  label: string;
  factors: BusinessFactors;
  recommendation: string;
  insights: string[];
  guided_qa: GuidedQAItem[];
  lat: number;
  lng: number;
  area: string;
}

export interface ResidentInsightResponse {
  postcode: string;
  role: "resident";
  safety_score: number;
  label: string;
  factors: ResidentFactors;
  insights: string[];
  guided_qa: GuidedQAItem[];
  lat: number;
  lng: number;
  area: string;
}

export interface CouncilInsightResponse {
  postcode: string;
  role: "council";
  service_gap_score: number;
  label: string;
  factors: CouncilFactors;
  insights: string[];
  guided_qa: GuidedQAItem[];
  lat: number;
  lng: number;
  area: string;
}

export type InsightResponse =
  | BusinessInsightResponse
  | ResidentInsightResponse
  | CouncilInsightResponse;

export interface LeaderboardEntry {
  postcode: string;
  area: string;
  lat: number;
  lng: number;
  score: number;
  label: string;
  income_bracket: string;
  population_density: string;
  // business_owner extras
  competitor_count?: number;
  footfall_index?: number;
  transport_stops?: number;
  // resident extras
  crime_rate?: string;
  nhs_distance_km?: number;
  bus_reliability_pct?: number;
  deprivation_index?: number;
  // council extras
  active_services?: number;
  planning_applications?: number;
}

export interface LeaderboardResponse {
  role: string;
  business_type: string | null;
  count: number;
  rankings: LeaderboardEntry[];
}

// ── V3 Feature types ──────────────────────────────────────────────────────────

export interface ForecastData {
  postcode: string;
  area: string;
  current_safety_score: number;
  projected_safety_2036: number;
  current_viability_score: number;
  projected_viability_2036: number;
  trend: string;
  trend_drivers: string[];
}

export interface CompareRequest {
  postcodes: string[];
  role: Role;
  business_type?: BusinessType;
}

export interface CompareResultEntry {
  postcode: string;
  area: string;
  score: number;
  label: string;
  rank: number;
  factors: Record<string, string | number>;
  lat: number;
  lng: number;
}

export interface CompareResponse {
  role: string;
  results: CompareResultEntry[];
}

export interface TalentFactors {
  broadband_speed_mbps: number;
  coworking_spaces: number;
  hospitality_venues: number;
  affordable_housing_index: number;
  graduate_employers: number;
}

export interface TalentData {
  postcode: string;
  area: string;
  talent_score: number;
  label: string;
  factors: TalentFactors;
  insight: string;
}

export interface Signal {
  type: string;
  icon: string;
  title: string;
  detail: string;
  impact: "positive" | "negative";
  date: string;
}

export interface SignalsResponse {
  postcode: string;
  area: string;
  count: number;
  signals: Signal[];
}

export interface InvestmentEntry {
  postcode: string;
  area: string;
  investment_priority: number;
  label: string;
  color: string;
  lat: number;
  lng: number;
  recommended_action: string;
  estimated_2036_impact: string;
}
