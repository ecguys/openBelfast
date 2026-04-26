"use client";

import { useState } from "react";
import Link from "next/link";
import ViabilityScore from "@/components/ViabilityScore";
import InsightCard from "@/components/InsightCard";
import MapViewHeatmap, { HeatmapPoint } from "@/components/MapViewHeatmap";
import { fetchInsights } from "@/lib/api";
import {
  Role,
  BusinessType,
  InsightResponse,
  BusinessInsightResponse,
  ResidentInsightResponse,
  CouncilInsightResponse,
} from "@/types";

const ALL_POSTCODES = ["BT1 1AA", "BT9 5EW", "BT14 6NR", "BT4 3LJ", "BT12 6AH"];

const ROLES: { value: Role; label: string; color: string }[] = [
  { value: "resident", label: "Resident — Safety", color: "blue" },
  { value: "business_owner", label: "Business — Viability", color: "green" },
  { value: "council", label: "Council — Service Gap", color: "purple" },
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

const SCORE_TITLE: Record<Role, string> = {
  resident: "Safety Score",
  business_owner: "Viability",
  council: "Gap Score",
};

function getScore(d: InsightResponse): number {
  if ("viability_score" in d) return d.viability_score;
  if ("safety_score" in d) return d.safety_score;
  return d.service_gap_score;
}

function getScoreBg(score: number, role: Role): string {
  const good = role === "council" ? score < 50 : score >= 65;
  const mid = role === "council" ? score < 70 : score >= 45;
  if (good) return "bg-green-100 text-green-700";
  if (mid) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

type CardColor = "blue" | "green" | "purple" | "amber" | "red" | "gray";

function crimeToColor(rate: string): CardColor {
  if (["very-low", "low"].includes(rate)) return "green";
  if (rate === "moderate") return "amber";
  return "red";
}

export default function ComparePage() {
  const [role, setRole] = useState<Role>("resident");
  const [businessType, setBusinessType] = useState<BusinessType>("salon");
  const [selected, setSelected] = useState<string[]>(["BT1 1AA", "BT9 5EW"]);
  const [results, setResults] = useState<InsightResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const togglePostcode = (pc: string) => {
    setSelected((prev) =>
      prev.includes(pc)
        ? prev.length > 1 ? prev.filter((p) => p !== pc) : prev
        : prev.length < 3 ? [...prev, pc] : prev
    );
  };

  const handleCompare = async () => {
    if (selected.length < 2) {
      setError("Select at least 2 postcodes to compare.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const fetches = selected.map((pc) =>
        fetchInsights({
          postcode: pc,
          role,
          business_type: role === "business_owner" ? businessType : undefined,
        })
      );
      setResults(await Promise.all(fetches));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const heatmapPoints: HeatmapPoint[] = results.map((d) => ({
    lat: (d as any).lat,
    lng: (d as any).lng,
    postcode: d.postcode,
    area: (d as any).area,
    score: getScore(d),
    label: d.label,
    role,
  }));

  const best =
    results.length > 0
      ? results.reduce((a, b) =>
          getScore(a) >= getScore(b) ? a : b
        )
      : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg">
        <div className="max-w-5xl mx-auto px-4 py-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white text-sm mb-3 transition-colors"
          >
            ← Back to home
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
              ⚖️
            </div>
            <div>
              <h1 className="text-2xl font-black">Compare Areas</h1>
              <p className="text-slate-300 text-sm">
                Compare up to 3 Belfast postcodes side by side
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Config panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-base font-bold text-gray-800 mb-4">
            Configure comparison
          </h2>

          {/* Role selector */}
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-600 mb-2">Role</p>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  onClick={() => { setRole(r.value); setResults([]); }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                    role === r.value
                      ? r.color === "blue"
                        ? "bg-blue-600 text-white border-blue-600"
                        : r.color === "green"
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-purple-600 text-white border-purple-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Business type (conditional) */}
          {role === "business_owner" && (
            <div className="mb-4">
              <p className="text-sm font-semibold text-gray-600 mb-2">
                Business Type
              </p>
              <div className="flex gap-2">
                {BUSINESS_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => { setBusinessType(t.value); setResults([]); }}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      businessType === t.value
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Postcode selector */}
          <div className="mb-5">
            <p className="text-sm font-semibold text-gray-600 mb-2">
              Postcodes{" "}
              <span className="text-gray-400 font-normal">
                (select 2–3)
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {ALL_POSTCODES.map((pc) => {
                const active = selected.includes(pc);
                const disabled = !active && selected.length >= 3;
                return (
                  <button
                    key={pc}
                    onClick={() => togglePostcode(pc)}
                    disabled={disabled}
                    className={`font-mono px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                      active
                        ? "bg-slate-800 text-white border-slate-800"
                        : disabled
                        ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed"
                        : "bg-white text-gray-700 border-gray-200 hover:border-slate-400"
                    }`}
                  >
                    {pc}
                    {active && (
                      <span className="ml-1.5 text-slate-400 font-normal">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              {selected.length}/3 selected
            </p>
          </div>

          <button
            onClick={handleCompare}
            disabled={loading || selected.length < 2}
            className="bg-slate-800 hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors"
          >
            {loading ? "Comparing…" : `Compare ${selected.length} Areas →`}
          </button>

          {error && (
            <p className="mt-3 text-red-500 text-sm">{error}</p>
          )}
        </div>

        {/* Results */}
        {results.length > 0 && (
          <>
            {/* Winner banner */}
            {best && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">🏆</span>
                <div>
                  <p className="font-bold text-amber-800 text-sm">
                    Best performer:{" "}
                    <span className="font-mono">{best.postcode}</span> —{" "}
                    {(best as any).area}
                  </p>
                  <p className="text-amber-600 text-xs mt-0.5">
                    Highest{" "}
                    {SCORE_TITLE[role].toLowerCase()} of{" "}
                    {getScore(best)}/100 ({best.label})
                  </p>
                </div>
              </div>
            )}

            {/* Side-by-side cards */}
            <div
              className={`grid gap-4 ${
                results.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"
              }`}
            >
              {results.map((d, idx) => {
                const score = getScore(d);
                const isBest = d.postcode === best?.postcode;
                return (
                  <div
                    key={d.postcode}
                    className={`bg-white rounded-2xl shadow-sm border p-5 ${
                      isBest ? "border-amber-300 ring-2 ring-amber-200" : "border-slate-200"
                    }`}
                  >
                    {isBest && (
                      <div className="flex items-center gap-1 text-amber-600 text-xs font-bold mb-2">
                        🏆 Best
                      </div>
                    )}
                    <div className="flex items-center gap-3 mb-4">
                      <span className="font-mono font-black text-lg text-gray-800">
                        {d.postcode}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getScoreBg(score, role)}`}
                      >
                        {d.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-3">
                      {(d as any).area}
                    </p>

                    <div className="flex justify-center mb-4">
                      <ViabilityScore
                        score={score}
                        label={d.label}
                        title={SCORE_TITLE[role]}
                        accentColor={ACCENT[role]}
                      />
                    </div>

                    {/* Role-specific factors */}
                    {role === "resident" && (
                      <div className="grid grid-cols-2 gap-2">
                        <InsightCard
                          title="Crime"
                          value={(d as ResidentInsightResponse).factors.crime_rate.replace(/-/g, " ")}
                          color={crimeToColor((d as ResidentInsightResponse).factors.crime_rate)}
                          icon="🔒"
                        />
                        <InsightCard
                          title="NHS"
                          value={`${(d as ResidentInsightResponse).factors.nhs_distance_km}km`}
                          color={(d as ResidentInsightResponse).factors.nhs_distance_km <= 1.5 ? "green" : "amber"}
                          icon="🏥"
                        />
                        <InsightCard
                          title="Bus"
                          value={`${(d as ResidentInsightResponse).factors.bus_reliability_pct}%`}
                          color={(d as ResidentInsightResponse).factors.bus_reliability_pct >= 75 ? "green" : "amber"}
                          icon="🚌"
                        />
                        <InsightCard
                          title="Deprivation"
                          value={`${(d as ResidentInsightResponse).factors.deprivation_index}/10`}
                          color={(d as ResidentInsightResponse).factors.deprivation_index <= 3 ? "green" : (d as ResidentInsightResponse).factors.deprivation_index <= 6 ? "amber" : "red"}
                          icon="📊"
                        />
                      </div>
                    )}

                    {role === "business_owner" && (
                      <div className="grid grid-cols-2 gap-2">
                        <InsightCard
                          title="Competitors"
                          value={`${(d as BusinessInsightResponse).factors.competitor_count}`}
                          color={(d as BusinessInsightResponse).factors.competitor_count <= 1 ? "green" : (d as BusinessInsightResponse).factors.competitor_count <= 3 ? "amber" : "red"}
                          icon="🏪"
                        />
                        <InsightCard
                          title="Footfall"
                          value={`${(d as BusinessInsightResponse).factors.footfall_index}/100`}
                          color={(d as BusinessInsightResponse).factors.footfall_index >= 70 ? "green" : "amber"}
                          icon="🚶"
                        />
                        <InsightCard
                          title="Income"
                          value={(d as BusinessInsightResponse).factors.income_bracket.replace(/-/g, " ")}
                          color={["high","medium-high"].includes((d as BusinessInsightResponse).factors.income_bracket) ? "green" : "amber"}
                          icon="💷"
                        />
                        <InsightCard
                          title="Transport"
                          value={`${(d as BusinessInsightResponse).factors.transport_stops} stops`}
                          color={(d as BusinessInsightResponse).factors.transport_stops >= 5 ? "green" : "amber"}
                          icon="🚌"
                        />
                      </div>
                    )}

                    {role === "council" && (
                      <div className="grid grid-cols-2 gap-2">
                        <InsightCard
                          title="Deprivation"
                          value={`${(d as CouncilInsightResponse).factors.deprivation_index}/10`}
                          color={(d as CouncilInsightResponse).factors.deprivation_index >= 7 ? "red" : (d as CouncilInsightResponse).factors.deprivation_index >= 5 ? "amber" : "green"}
                          icon="📉"
                        />
                        <InsightCard
                          title="Services"
                          value={`${(d as CouncilInsightResponse).factors.active_services}`}
                          color={(d as CouncilInsightResponse).factors.active_services >= 4 ? "green" : (d as CouncilInsightResponse).factors.active_services >= 2 ? "amber" : "red"}
                          icon="🏥"
                        />
                        <InsightCard
                          title="Planning Apps"
                          value={`${(d as CouncilInsightResponse).factors.planning_applications}`}
                          color={(d as CouncilInsightResponse).factors.planning_applications >= 4 ? "green" : "amber"}
                          icon="📋"
                        />
                        <InsightCard
                          title="Density"
                          value={(d as CouncilInsightResponse).factors.population_density}
                          color="purple"
                          icon="👥"
                        />
                      </div>
                    )}

                    {/* Report link */}
                    <Link
                      href={`/dashboard/report?postcode=${encodeURIComponent(d.postcode)}&role=${role}${role === "business_owner" ? `&business_type=${businessType}` : ""}`}
                      className="block mt-4 text-center text-xs text-gray-400 hover:text-gray-600 underline"
                    >
                      Generate report →
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Shared map */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-1">
                Comparison Map
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                Circle size indicates relative urgency · Hover for details
              </p>
              <MapViewHeatmap points={heatmapPoints} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
