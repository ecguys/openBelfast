"use client";

import { useEffect, useState } from "react";

interface TalentFactors {
  broadband_speed_mbps: number;
  coworking_spaces: number;
  hospitality_venues: number;
  affordable_housing_index: number;
  graduate_employers: number;
}

interface TalentData {
  talent_score: number;
  label: string;
  factors: TalentFactors;
  insight: string;
}

interface TalentScoreCardProps {
  postcode: string;
}

const FACTOR_ROWS: {
  key: keyof TalentFactors;
  icon: string;
  label: string;
  format: (v: number) => string;
  maxVal: number;
}[] = [
  {
    key: "broadband_speed_mbps",
    icon: "📶",
    label: "Broadband Speed",
    format: (v) => `${v} Mbps`,
    maxVal: 100,
  },
  {
    key: "coworking_spaces",
    icon: "💻",
    label: "Co-working Spaces",
    format: (v) => `${v} space${v !== 1 ? "s" : ""}`,
    maxVal: 6,
  },
  {
    key: "hospitality_venues",
    icon: "🍺",
    label: "Hospitality Venues",
    format: (v) => `${v} venue${v !== 1 ? "s" : ""}`,
    maxVal: 25,
  },
  {
    key: "affordable_housing_index",
    icon: "🏠",
    label: "Affordable Housing Index",
    format: (v) => `${v}/100`,
    maxVal: 100,
  },
  {
    key: "graduate_employers",
    icon: "🎓",
    label: "Graduate Employers",
    format: (v) => `${v} employer${v !== 1 ? "s" : ""}`,
    maxVal: 8,
  },
];

function labelStyle(label: string): string {
  if (label === "Strong retention") return "bg-green-100 text-green-700";
  if (label === "Moderate retention") return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export default function TalentScoreCard({ postcode }: TalentScoreCardProps) {
  const [data, setData] = useState<TalentData | null>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/talent/${encodeURIComponent(postcode)}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postcode, API_BASE]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6 animate-pulse">
        <div className="h-4 bg-gray-100 rounded w-48 mb-4" />
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 bg-gray-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - data.talent_score / 100);
  const ringColor =
    data.talent_score >= 75
      ? "#a855f7"
      : data.talent_score >= 50
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <span className="text-lg">🧠</span>
        <h3 className="text-base font-bold text-gray-800">Talent Retention Score</h3>
      </div>

      {/* Score ring + label */}
      <div className="flex items-center gap-6 mb-5">
        <svg width="100" height="100" viewBox="0 0 90 90" className="flex-shrink-0">
          <circle cx="45" cy="45" r={r} fill="none" stroke="#e5e7eb" strokeWidth="8" />
          <circle
            cx="45"
            cy="45"
            r={r}
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 45 45)"
            style={{ transition: "stroke-dashoffset 1.2s ease-in-out" }}
          />
          <text
            x="45"
            y="42"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="20"
            fontWeight="bold"
            fill={ringColor}
          >
            {data.talent_score}
          </text>
          <text x="45" y="57" textAnchor="middle" fontSize="9" fill="#9ca3af">
            /100
          </text>
        </svg>
        <div>
          <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${labelStyle(data.label)}`}>
            {data.label}
          </span>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">{data.insight}</p>
        </div>
      </div>

      {/* Factor rows */}
      <div className="space-y-3">
        {FACTOR_ROWS.map(({ key, icon, label, format, maxVal }) => {
          const val = data.factors[key];
          const pct = Math.min(100, (val / maxVal) * 100);
          return (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                  <span>{icon}</span> {label}
                </span>
                <span className="text-xs font-bold text-gray-700">{format(val)}</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-1.5 rounded-full"
                  style={{
                    width: `${pct}%`,
                    background: ringColor,
                    transition: "width 0.8s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
