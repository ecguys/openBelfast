/**
 * Client-side mirror of backend/services/scoring.py
 * Used exclusively for live what-if scenario calculations — no API call needed.
 */

const INCOME_SCORES: Record<string, number> = {
  high: 100,
  "medium-high": 80,
  medium: 60,
  "low-medium": 40,
  low: 20,
};

const CRIME_SCORES: Record<string, number> = {
  "very-low": 100,
  low: 80,
  moderate: 50,
  high: 20,
  "very-high": 5,
};

function competitorScore(count: number): number {
  const map: Record<number, number> = { 0: 100, 1: 85, 2: 70, 3: 55, 4: 40 };
  return map[count] ?? 20;
}

function transportScore(stops: number): number {
  if (stops >= 7) return 100;
  if (stops >= 6) return 90;
  if (stops >= 5) return 80;
  if (stops >= 4) return 70;
  if (stops >= 3) return 55;
  if (stops >= 2) return 40;
  if (stops >= 1) return 20;
  return 0;
}

function nhsScore(km: number): number {
  if (km <= 0.5) return 100;
  if (km <= 1.0) return 85;
  if (km <= 1.5) return 70;
  if (km <= 2.0) return 50;
  if (km <= 2.5) return 35;
  return 20;
}

function depToSafety(idx: number): number {
  if (idx <= 2) return 100;
  if (idx <= 4) return 80;
  if (idx <= 6) return 60;
  if (idx <= 8) return 40;
  return 20;
}

function viabilityLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 45) return "Moderate";
  return "Poor";
}

function safetyLabel(score: number): string {
  if (score >= 75) return "Very Safe";
  if (score >= 60) return "Safe";
  if (score >= 40) return "Moderate Risk";
  return "High Risk";
}

export function computeBusinessViability(
  competitorCount: number,
  footfallIndex: number,
  incomeBracket: string,
  transportStops: number
): { score: number; label: string } {
  const c = competitorScore(Math.round(competitorCount));
  const f = Math.min(100, Math.max(0, footfallIndex));
  const i = INCOME_SCORES[incomeBracket] ?? 50;
  const t = transportScore(Math.round(transportStops));
  const score = Math.round(c * 0.3 + f * 0.3 + i * 0.25 + t * 0.15);
  return { score, label: viabilityLabel(score) };
}

export function computeResidentSafety(
  crimeRate: string,
  nhsDistanceKm: number,
  busReliabilityPct: number,
  deprivationIndex: number
): { score: number; label: string } {
  const cr = CRIME_SCORES[crimeRate] ?? 50;
  const nhs = nhsScore(nhsDistanceKm);
  const bus = Math.min(100, Math.max(0, busReliabilityPct));
  const dep = depToSafety(Math.round(deprivationIndex));
  const score = Math.round(cr * 0.35 + nhs * 0.25 + bus * 0.25 + dep * 0.15);
  return { score, label: safetyLabel(score) };
}
