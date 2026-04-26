"use client";

import { useEffect, useState } from "react";

interface ForecastData {
  current_safety_score: number;
  projected_safety_2036: number;
  current_viability_score: number;
  projected_viability_2036: number;
  trend: string;
  trend_drivers: string[];
}

interface Forecast2036CardProps {
  postcode: string;
  accentColor?: string;
}

// Inline mini score ring (CSS only, no external lib)
function MiniRing({
  score,
  label,
  color,
  pulse = false,
}: {
  score: number;
  label: string;
  color: string;
  pulse?: boolean;
}) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);

  return (
    <div className={`flex flex-col items-center gap-1 ${pulse ? "animate-pulse" : ""}`}>
      <svg width="88" height="88" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#e5e7eb" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 1.2s ease-in-out" }}
        />
        <text
          x="40"
          y="37"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="18"
          fontWeight="bold"
          fill={color}
        >
          {score}
        </text>
        <text x="40" y="52" textAnchor="middle" fontSize="8" fill="#9ca3af">
          /100
        </text>
      </svg>
      <p className="text-xs font-semibold text-gray-500">{label}</p>
    </div>
  );
}

export default function Forecast2036Card({
  postcode,
  accentColor = "#6366f1",
}: Forecast2036CardProps) {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/forecast/${encodeURIComponent(postcode)}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {/* silently ignore — card simply won't render */})
      .finally(() => setLoading(false));
  }, [postcode, API_BASE]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-pulse">
        <div className="h-4 bg-gray-100 rounded w-40 mb-4" />
        <div className="h-20 bg-gray-100 rounded" />
      </div>
    );
  }

  if (!data) return null;

  const improving = data.trend === "Improving";
  const safetyDelta = data.projected_safety_2036 - data.current_safety_score;
  const viabilityDelta = data.projected_viability_2036 - data.current_viability_score;

  const ringColor2036 = improving ? "#22c55e" : "#ef4444";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔮</span>
          <h3 className="text-base font-bold text-gray-800">Belfast 2036 Forecast</h3>
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${
            improving
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {improving ? "↑" : "↓"} {data.trend}
        </span>
      </div>

      {/* Score rings row */}
      <div className="flex items-center justify-around mb-5">
        {/* Safety: Today vs 2036 */}
        <div className="text-center">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">
            Safety — Today
          </p>
          <MiniRing
            score={data.current_safety_score}
            label="Current"
            color="#9ca3af"
          />
        </div>

        <div className="flex flex-col items-center gap-1 px-2">
          <span
            className={`text-2xl font-black ${
              safetyDelta >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {safetyDelta >= 0 ? `+${safetyDelta}` : safetyDelta}
          </span>
          <span className="text-xs text-gray-400">pts</span>
          <svg
            className="w-5 h-5 text-gray-300 mt-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: accentColor }}>
            Safety — 2036
          </p>
          <MiniRing
            score={data.projected_safety_2036}
            label="Projected"
            color={ringColor2036}
            pulse
          />
        </div>

        <div className="hidden sm:flex flex-col items-center gap-1 px-2">
          <span
            className={`text-2xl font-black ${
              viabilityDelta >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {viabilityDelta >= 0 ? `+${viabilityDelta}` : viabilityDelta}
          </span>
          <span className="text-xs text-gray-400">pts</span>
        </div>

        <div className="hidden sm:block text-center">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: accentColor }}>
            Viability — 2036
          </p>
          <MiniRing
            score={data.projected_viability_2036}
            label="Projected"
            color={ringColor2036}
            pulse
          />
        </div>
      </div>

      {/* Trend drivers */}
      <ul className="space-y-1.5">
        {data.trend_drivers.map((driver, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
            <span
              className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
              style={{ background: improving ? "#22c55e" : "#ef4444" }}
            />
            {driver}
          </li>
        ))}
      </ul>
    </div>
  );
}
