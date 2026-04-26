"use client";

import { useEffect, useState } from "react";

interface Signal {
  type: string;
  icon: string;
  title: string;
  detail: string;
  impact: "positive" | "negative";
  date: string;
}

interface SignalsData {
  postcode: string;
  area: string;
  count: number;
  signals: Signal[];
}

interface SignalsFeedProps {
  postcode: string;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function SignalsFeed({ postcode }: SignalsFeedProps) {
  const [data, setData] = useState<SignalsData | null>(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/signals/${encodeURIComponent(postcode)}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postcode, API_BASE]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-pulse">
        <div className="h-4 bg-gray-100 rounded w-40 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">📡</span>
          <h3 className="text-base font-bold text-gray-800">Live Area Signals</h3>
        </div>
        <span className="text-xs text-gray-400">Updated: {today}</span>
      </div>

      {/* Signal cards */}
      <div className="space-y-3">
        {data.signals.map((signal, i) => (
          <div
            key={i}
            className={`pl-3 pr-4 py-3 rounded-xl border-l-4 bg-gray-50 ${
              signal.impact === "positive"
                ? "border-green-400"
                : "border-red-400"
            }`}
          >
            <div className="flex items-start gap-2">
              <span className="text-base flex-shrink-0 mt-0.5">{signal.icon}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">
                    {signal.title}
                  </p>
                  <span
                    className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                      signal.impact === "positive"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {signal.impact === "positive" ? "↑ Positive" : "↓ Concern"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{signal.detail}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(signal.date)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
