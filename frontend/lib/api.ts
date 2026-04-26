import {
  InsightRequest,
  InsightResponse,
  LeaderboardResponse,
  ForecastData,
  CompareRequest,
  CompareResponse,
  TalentData,
  SignalsResponse,
  InvestmentEntry,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchInsights(request: InsightRequest): Promise<InsightResponse> {
  const res = await fetch(`${API_BASE}/api/insights`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export async function fetchLeaderboard(
  role: string,
  businessType?: string
): Promise<LeaderboardResponse> {
  const params = new URLSearchParams({ role });
  if (businessType) params.append("business_type", businessType);

  const res = await fetch(`${API_BASE}/api/leaderboard?${params}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `Request failed with status ${res.status}`);
  }
  return res.json();
}

// ── V3 helpers ────────────────────────────────────────────────────────────────

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchForecast(postcode: string): Promise<ForecastData> {
  return get<ForecastData>(`/api/forecast/${encodeURIComponent(postcode)}`);
}

export async function fetchCompare(req: CompareRequest): Promise<CompareResponse> {
  const res = await fetch(`${API_BASE}/api/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchTalent(postcode: string): Promise<TalentData> {
  return get<TalentData>(`/api/talent/${encodeURIComponent(postcode)}`);
}

export async function fetchSignals(postcode: string): Promise<SignalsResponse> {
  return get<SignalsResponse>(`/api/signals/${encodeURIComponent(postcode)}`);
}

export async function fetchInvestmentMap(): Promise<InvestmentEntry[]> {
  return get<InvestmentEntry[]>("/api/investment-map");
}
