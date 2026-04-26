"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ViabilityScore from "@/components/ViabilityScore";
import { fetchInsights } from "@/lib/api";
import {
  Role,
  InsightResponse,
  BusinessInsightResponse,
  ResidentInsightResponse,
} from "@/types";

const ACCENT: Record<Role, string> = {
  resident: "#3b82f6",
  business_owner: "#16a34a",
  council: "#9333ea",
};

const ROLE_LABEL: Record<Role, string> = {
  resident: "Resident",
  business_owner: "Business Owner",
  council: "Council Officer",
};

const SCORE_TITLE: Record<Role, string> = {
  resident: "Safety Score",
  business_owner: "Viability Score",
  council: "Service Gap Score",
};

function getScore(d: InsightResponse): number {
  if ("viability_score" in d) return d.viability_score;
  if ("safety_score" in d) return d.safety_score;
  return d.service_gap_score;
}

function labelBg(score: number, role: Role): string {
  const good = role === "council" ? score < 50 : score >= 65;
  const mid  = role === "council" ? score < 70 : score >= 45;
  if (good) return "bg-green-100 text-green-700";
  if (mid)  return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

// ─── inner component (needs useSearchParams) ─────────────────────────────────

function ReportContent() {
  const params = useSearchParams();
  const postcode = params.get("postcode") ?? "";
  const role = (params.get("role") ?? "resident") as Role;
  const businessType = params.get("business_type") ?? undefined;

  const [data, setData] = useState<InsightResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!postcode || !role) {
      setError("Missing postcode or role — navigate here from a dashboard.");
      setLoading(false);
      return;
    }
    fetchInsights({
      postcode,
      role,
      business_type: businessType as "salon" | "cafe" | "gym" | undefined,
    })
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Error"))
      .finally(() => setLoading(false));
  }, [postcode, role, businessType]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-gray-400 text-sm">Generating report…</p>
      </div>
    );

  if (error || !data)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4">
        <p className="text-red-500 text-sm">{error || "No data."}</p>
        <Link href="/" className="text-blue-600 underline text-sm">
          ← Back to home
        </Link>
      </div>
    );

  const score = getScore(data);
  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Toolbar — hidden when printing */}
      <div className="print:hidden flex items-center gap-3 px-6 py-3 bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
        <Link href="/" className="text-gray-400 hover:text-gray-700 text-sm">
          ← Home
        </Link>
        <span className="text-gray-300">|</span>
        <Link
          href={`/dashboard/${role === "business_owner" ? "business" : role}`}
          className="text-gray-400 hover:text-gray-700 text-sm"
        >
          ← Dashboard
        </Link>
        <span className="flex-1" />
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          🖨️ Print / Save PDF
        </button>
      </div>

      {/* Report body — max width for readability, centred */}
      <div className="max-w-2xl mx-auto px-8 py-10">
        {/* Masthead */}
        <div className="flex items-start justify-between mb-6 pb-5 border-b-2 border-gray-200">
          <div>
            <h1 className="text-2xl font-black text-gray-900 leading-tight">
              Open Belfast
            </h1>
            <p className="text-gray-400 text-sm">Civic Intelligence Report</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Generated</p>
            <p className="text-sm font-semibold text-gray-700">{today}</p>
            <p className="text-xs text-gray-400 mt-0.5">{ROLE_LABEL[role]}</p>
          </div>
        </div>

        {/* Score + postcode */}
        <div className="flex items-center gap-6 mb-8">
          <ViabilityScore
            score={score}
            label={data.label}
            title={SCORE_TITLE[role]}
            accentColor={ACCENT[role]}
          />
          <div>
            <p className="text-4xl font-black font-mono text-gray-900 leading-none">
              {data.postcode}
            </p>
            <p className="text-gray-500 mt-1">{(data as any).area}</p>
            <span
              className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-2 ${labelBg(score, role)}`}
            >
              {data.label}
            </span>
            {businessType && (
              <p className="text-xs text-gray-400 mt-1.5 capitalize">
                Business type: {businessType}
              </p>
            )}
          </div>
        </div>

        {/* Recommendation (business only) */}
        {"recommendation" in data && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-7">
            <p className="text-xs font-bold text-green-600 uppercase tracking-wide mb-1">
              Recommendation
            </p>
            <p className="text-sm text-green-800">
              {(data as BusinessInsightResponse).recommendation}
            </p>
          </div>
        )}

        {/* Factors table */}
        <div className="mb-7">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Key Factors
          </h2>
          <table className="w-full text-sm border-collapse">
            <tbody>
              {Object.entries(data.factors).map(([key, value]) => (
                <tr key={key} className="border-b border-gray-100">
                  <td className="py-2.5 text-gray-500 capitalize">
                    {key.replace(/_/g, " ")}
                  </td>
                  <td className="py-2.5 font-semibold text-gray-800 text-right">
                    {String(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Insights */}
        <div className="mb-7">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Insights
          </h2>
          <ul className="space-y-2">
            {data.insights.map((ins, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span
                  className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                  style={{ background: ACCENT[role] }}
                />
                {ins}
              </li>
            ))}
          </ul>
        </div>

        {/* Q&A */}
        <div className="mb-7">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            Q&amp;A Summary
          </h2>
          <div className="space-y-4">
            {data.guided_qa.map((qa, i) => (
              <div key={i} className="border-l-2 pl-4" style={{ borderColor: ACCENT[role] }}>
                <p className="text-sm font-semibold text-gray-800">{qa.question}</p>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">
                  {qa.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Score breakdown note */}
        {role === "business_owner" && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-7 text-xs text-gray-500">
            <p className="font-bold text-gray-600 mb-1">Scoring methodology</p>
            Viability score (0–100) weighted across: competitor density (30%),
            footfall index (30%), income bracket (25%), transport access (15%).
          </div>
        )}
        {role === "resident" && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-7 text-xs text-gray-500">
            <p className="font-bold text-gray-600 mb-1">Scoring methodology</p>
            Safety score (0–100) weighted across: crime rate (35%), NHS
            proximity (25%), bus reliability (25%), deprivation index (15%).
          </div>
        )}
        {role === "council" && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-7 text-xs text-gray-500">
            <p className="font-bold text-gray-600 mb-1">Scoring methodology</p>
            Service gap score (0–100) weighted across: deprivation index (40%),
            service shortfall (30%), planning inactivity (15%), population
            pressure (15%). Higher = more underserved.
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-gray-200 pt-5 flex justify-between text-xs text-gray-400">
          <span>Open Belfast · openbelfast.local</span>
          <span>Demo data only · Not for official use</span>
        </div>
      </div>

      {/* Print styles injected inline */}
      <style>{`
        @media print {
          body { background: white; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}

// ─── page export (Suspense required for useSearchParams in Next.js 14) ────────

export default function ReportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <p className="text-gray-400 text-sm">Loading…</p>
        </div>
      }
    >
      <ReportContent />
    </Suspense>
  );
}
