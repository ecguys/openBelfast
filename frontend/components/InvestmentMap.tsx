"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { InvestmentPoint } from "./InvestmentMapClient";

const InvestmentMapClient = dynamic(() => import("./InvestmentMapClient"), {
  ssr: false,
  loading: () => (
    <div className="h-[380px] bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
      <p className="text-gray-400 text-sm">Loading investment map…</p>
    </div>
  ),
});

const LABEL_STYLES: Record<string, string> = {
  "Critical Priority": "bg-red-100 text-red-700 border-red-200",
  "High Priority":     "bg-orange-100 text-orange-700 border-orange-200",
  "Medium Priority":   "bg-amber-100 text-amber-700 border-amber-200",
  "Low Priority":      "bg-green-100 text-green-700 border-green-200",
};

const BAR_COLORS: Record<string, string> = {
  "Critical Priority": "bg-red-500",
  "High Priority":     "bg-orange-500",
  "Medium Priority":   "bg-amber-400",
  "Low Priority":      "bg-green-500",
};

const RANK_MEDALS: Record<number, string> = { 0: "🥇", 1: "🥈", 2: "🥉" };

export default function InvestmentMap() {
  const [points, setPoints] = useState<InvestmentPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    fetch(`${API_BASE}/api/investment-map`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setPoints)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [API_BASE]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-[380px] bg-gray-100 rounded-xl" />
        <div className="h-32 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
        Failed to load investment map: {error}
        <br />
        <span className="text-xs text-red-400">
          Ensure backend is running on port 8000.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Description */}
      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
        <p className="text-xs text-purple-700 leading-relaxed">
          <strong>Investment Priority</strong> is calculated from deprivation index,
          population density, and current active services. Higher score = more urgent
          need for council investment.
        </p>
      </div>

      {/* Map */}
      <InvestmentMapClient points={points} />

      {/* Ranked list */}
      <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-4">
          Ranked Investment Priorities
        </h3>
        <div className="space-y-3">
          {points.map((p, i) => (
            <div key={p.postcode} className="flex items-start gap-3">
              <span className="text-lg w-7 text-center flex-shrink-0 mt-0.5">
                {RANK_MEDALS[i] ?? `#${i + 1}`}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-mono font-bold text-gray-800 text-sm">
                    {p.postcode}
                  </span>
                  <span className="text-gray-400 text-xs">·</span>
                  <span className="text-gray-500 text-xs">{p.area}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      LABEL_STYLES[p.label] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {p.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${BAR_COLORS[p.label] ?? "bg-gray-400"}`}
                      style={{ width: `${p.investment_priority}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-gray-500 w-8 text-right">
                    {p.investment_priority}
                  </span>
                </div>
                <p className="text-xs text-gray-500 leading-snug">
                  📋 {p.recommended_action}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  🔮 {p.estimated_2036_impact}
                </p>
              </div>
              <Link
                href={`/dashboard/report?postcode=${encodeURIComponent(p.postcode)}&role=council`}
                className="text-xs text-purple-500 hover:text-purple-700 underline flex-shrink-0 mt-1 hidden sm:block"
              >
                View Report →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
