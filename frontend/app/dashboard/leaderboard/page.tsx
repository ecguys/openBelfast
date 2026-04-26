"use client";

import { useState } from "react";
import Link from "next/link";
import MapViewHeatmap, { HeatmapPoint } from "@/components/MapViewHeatmap";
import { fetchLeaderboard } from "@/lib/api";
import { LeaderboardEntry, Role, BusinessType } from "@/types";

const ROLES: { value: Role; label: string; emoji: string; color: string }[] = [
  { value: "resident", label: "Safest Areas", emoji: "🏠", color: "blue" },
  { value: "business_owner", label: "Best for Business", emoji: "🏢", color: "green" },
  { value: "council", label: "Most Underserved", emoji: "🏛️", color: "purple" },
];

const BUSINESS_TYPES: { value: BusinessType; label: string }[] = [
  { value: "salon", label: "Hair Salon" },
  { value: "cafe", label: "Café" },
  { value: "gym", label: "Gym" },
];

const ACCENT: Record<Role, string> = {
  resident: "#3b82f6",
  business_owner: "#16a34a",
  council: "#9333ea",
};

function rankMedal(rank: number): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

function scoreBg(score: number, role: Role): string {
  const good = role === "council" ? score < 50 : score >= 65;
  const mid  = role === "council" ? score < 70 : score >= 45;
  if (good) return "bg-green-100 text-green-700";
  if (mid)  return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function scoreBarColor(score: number, role: Role): string {
  const good = role === "council" ? score < 50 : score >= 65;
  const mid  = role === "council" ? score < 70 : score >= 45;
  if (good) return "bg-green-500";
  if (mid)  return "bg-amber-400";
  return "bg-red-500";
}

function extraMeta(entry: LeaderboardEntry, role: Role): string {
  if (role === "resident")
    return `Crime: ${entry.crime_rate?.replace(/-/g, " ")} · NHS: ${entry.nhs_distance_km}km`;
  if (role === "business_owner")
    return `${entry.competitor_count} competitor(s) · Footfall: ${entry.footfall_index}/100`;
  return `Deprivation: ${entry.deprivation_index}/10 · Services: ${entry.active_services}`;
}

export default function LeaderboardPage() {
  const [role, setRole] = useState<Role>("resident");
  const [businessType, setBusinessType] = useState<BusinessType>("salon");
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const handleLoad = async (r: Role, bt?: BusinessType) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchLeaderboard(r, r === "business_owner" ? bt : undefined);
      setRankings(res.rankings);
      setLoaded(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const switchRole = (r: Role) => {
    setRole(r);
    setRankings([]);
    setLoaded(false);
  };

  const heatmapPoints: HeatmapPoint[] = rankings.map((e, i) => ({
    lat: e.lat,
    lng: e.lng,
    postcode: e.postcode,
    area: e.area,
    score: e.score,
    label: e.label,
    role,
    rank: i + 1,
  }));

  const scoreTitle = role === "resident"
    ? "Safety Score"
    : role === "business_owner"
    ? "Viability Score"
    : "Service Gap Score";

  const contextNote = role === "council"
    ? "Higher score = more underserved. Most urgent areas shown first."
    : "Higher score = better. Top-ranked area shown first.";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white text-sm mb-3 transition-colors"
          >
            ← Back to home
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
              🏆
            </div>
            <div>
              <h1 className="text-2xl font-black">City Rankings</h1>
              <p className="text-slate-300 text-sm">
                All Belfast demo areas ranked by score
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {/* Role tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <div className="flex flex-wrap gap-2 mb-5">
            {ROLES.map((r) => (
              <button
                key={r.value}
                onClick={() => switchRole(r.value)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  role === r.value
                    ? r.color === "blue"
                      ? "bg-blue-600 text-white border-blue-600"
                      : r.color === "green"
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-purple-600 text-white border-purple-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                }`}
              >
                {r.emoji} {r.label}
              </button>
            ))}
          </div>

          {role === "business_owner" && (
            <div className="flex gap-2 mb-5">
              {BUSINESS_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setBusinessType(t.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    businessType === t.value
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-white text-gray-500 border-gray-200 hover:border-gray-400"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => handleLoad(role, businessType)}
            disabled={loading}
            className="bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors"
          >
            {loading ? "Loading rankings…" : "Show Rankings →"}
          </button>

          {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
        </div>

        {loaded && rankings.length > 0 && (
          <>
            {/* Podium top-3 */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-gray-800 mb-1">
                Top 3 — {scoreTitle}
              </h2>
              <p className="text-xs text-gray-400 mb-5">{contextNote}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {rankings.slice(0, 3).map((entry, i) => (
                  <div
                    key={entry.postcode}
                    className={`rounded-xl p-4 border text-center ${
                      i === 0
                        ? "border-amber-300 bg-amber-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <p className="text-2xl mb-1">{rankMedal(i + 1)}</p>
                    <p className="font-mono font-black text-lg text-gray-800">
                      {entry.postcode}
                    </p>
                    <p className="text-xs text-gray-500 mb-2">{entry.area}</p>
                    <div className="flex items-center justify-center mb-2">
                      <span
                        className="text-4xl font-black"
                        style={{ color: ACCENT[role] }}
                      >
                        {entry.score}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${scoreBg(entry.score, role)}`}
                    >
                      {entry.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Full table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-gray-800 mb-4">
                Full Rankings
              </h2>
              <div className="space-y-3">
                {rankings.map((entry, i) => (
                  <div
                    key={entry.postcode}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-lg w-8 text-center flex-shrink-0">
                      {rankMedal(i + 1)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono font-bold text-gray-800">
                          {entry.postcode}
                        </span>
                        <span className="text-gray-400 text-xs">·</span>
                        <span className="text-gray-500 text-xs truncate">
                          {entry.area}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{extraMeta(entry, role)}</p>
                      {/* Score bar */}
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${scoreBarColor(entry.score, role)}`}
                            style={{ width: `${entry.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-600 w-6 text-right">
                          {entry.score}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${scoreBg(entry.score, role)}`}
                    >
                      {entry.label}
                    </span>
                    <Link
                      href={`/dashboard/report?postcode=${encodeURIComponent(entry.postcode)}&role=${role}${role === "business_owner" ? `&business_type=${businessType}` : ""}`}
                      className="text-xs text-gray-400 hover:text-gray-700 underline flex-shrink-0 hidden sm:block"
                    >
                      Report
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Heatmap */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-1">
                City Map
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                {role === "council"
                  ? "Larger/redder circles indicate greater service gaps"
                  : "Larger/redder circles indicate lower scores — areas to improve"}
              </p>
              <MapViewHeatmap points={heatmapPoints} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
