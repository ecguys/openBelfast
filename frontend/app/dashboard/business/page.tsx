"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PostcodeInput from "@/components/PostcodeInput";
import ViabilityScore from "@/components/ViabilityScore";
import InsightCard from "@/components/InsightCard";
import GuidedQA from "@/components/GuidedQA";
import MapView from "@/components/MapView";
import { BusinessWhatIf } from "@/components/WhatIfSliders";
import Forecast2036Card from "@/components/Forecast2036Card";
import SignalsFeed from "@/components/SignalsFeed";
import TopNav from "@/components/TopNav";
import ChatBot from "@/components/ChatBot";
import { useStaggeredReveal } from "@/hooks/useStaggeredReveal";
import { fetchInsights } from "@/lib/api";
import { BusinessInsightResponse } from "@/types";
import type { ChatAction } from "@/lib/chatbot";

type CardColor = "green" | "amber" | "red" | "gray";

function competitorColor(count: number): CardColor {
  if (count <= 1) return "green";
  if (count <= 3) return "amber";
  return "red";
}
function footfallColor(idx: number): CardColor {
  if (idx >= 70) return "green";
  if (idx >= 50) return "amber";
  return "red";
}
function incomeColor(bracket: string): CardColor {
  if (["high", "medium-high"].includes(bracket)) return "green";
  if (bracket === "medium") return "amber";
  return "red";
}

const LABEL_COLORS: Record<string, string> = {
  Excellent: "bg-green-100 text-green-700",
  Good: "bg-emerald-100 text-emerald-700",
  Moderate: "bg-amber-100 text-amber-700",
  Poor: "bg-red-100 text-red-700",
};

export default function BusinessDashboard() {
  const [data, setData] = useState<BusinessInsightResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [postcode, setPostcode] = useState("");
  const [activeBusinessType, setActiveBusinessType] = useState("salon");
  const [overlayVisible, setOverlayVisible] = useState(false);

  const router = useRouter();
  const { setRef: stagger, trigger: triggerReveal } = useStaggeredReveal();

  const handleSubmit = async (pc: string, businessType?: string) => {
    setPostcode(pc);
    setLoading(true);
    setError("");
    if (businessType) setActiveBusinessType(businessType);
    try {
      const result = await fetchInsights({
        postcode: pc,
        role: "business_owner",
        business_type: businessType as "salon" | "cafe" | "gym",
      });
      setData(result as BusinessInsightResponse);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`Failed to load insights: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!data) return;
    const t = setTimeout(triggerReveal, 60);
    return () => clearTimeout(t);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChatAction = useCallback(
    (action: ChatAction) => {
      if (action.type === "scroll" || action.type === "highlight") {
        const el = document.getElementById(action.target);
        if (!el) return;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        setOverlayVisible(true);
        el.style.transition = "box-shadow 0.3s ease";
        el.style.boxShadow = "0 0 0 3px rgba(251,191,36,0.85)";
        setTimeout(() => {
          el.style.transition = "box-shadow 0.5s ease";
          el.style.boxShadow = "";
        }, 2000);
        setTimeout(() => setOverlayVisible(false), 1500);
      } else if (action.type === "navigate") {
        router.push(action.target);
      } else if (action.type === "open_tool" && action.target === "report" && postcode) {
        router.push(
          `/dashboard/report?postcode=${encodeURIComponent(postcode)}&role=business_owner&business_type=${activeBusinessType}`
        );
      }
    },
    [router, postcode, activeBusinessType]
  );

  return (
    <div className="min-h-screen bg-green-50">
      <TopNav postcode={postcode || undefined} role="business_owner" />
      <div className="h-12" />

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <Link href="/" className="inline-flex items-center gap-1 text-green-200 hover:text-white text-sm mb-3 transition-colors">
            ← Back to roles
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">🏢</div>
            <div>
              <h1 className="text-2xl font-black leading-tight">Business Dashboard</h1>
              <p className="text-green-200 text-sm">Viability &amp; market analysis by postcode</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">

        {/* Input */}
        <div id="section-input" ref={stagger(0)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
          <h2 className="text-base font-bold text-gray-800 mb-4">Enter postcode &amp; business type</h2>
          <PostcodeInput role="business_owner" onSubmit={handleSubmit} loading={loading} />
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm leading-snug">
              {error}
              <br />
              <span className="text-xs text-red-400">Make sure the backend is running: <code>uvicorn main:app --reload</code> on port 8000</span>
            </div>
          )}
        </div>

        {data && (
          <>
            {/* Score overview */}
            <div id="section-score" ref={stagger(1)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ViabilityScore score={data.viability_score} label={data.label} title="Viability Score" accentColor="#16a34a" />
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="font-mono font-bold text-2xl text-gray-800">{data.postcode}</span>
                    <span className="text-gray-400 text-sm">·</span>
                    <span className="text-gray-600 text-sm">{data.area}</span>
                  </div>
                  <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${LABEL_COLORS[data.label] || "bg-gray-100 text-gray-700"}`}>
                    {data.label}
                  </span>
                  <p className="text-sm text-gray-600 leading-relaxed mb-4">{data.recommendation}</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
                    {data.insights.map((ins, i) => (
                      <span key={i} className="text-xs bg-green-50 text-green-700 border border-green-100 px-2.5 py-1 rounded-full">{ins}</span>
                    ))}
                  </div>
                  <Link href={`/dashboard/report?postcode=${encodeURIComponent(data.postcode)}&role=business_owner&business_type=${activeBusinessType}`} className="inline-flex items-center gap-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors">
                    🖨️ Generate Report
                  </Link>
                </div>
              </div>
            </div>

            {/* Factor grid */}
            <div id="section-factors" ref={stagger(2)} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InsightCard title="Competitors" value={`${data.factors.competitor_count} nearby`} description="Within 500m" color={competitorColor(data.factors.competitor_count)} icon="🏪" />
              <InsightCard title="Footfall Index" value={`${data.factors.footfall_index} / 100`} description={data.factors.footfall_index >= 70 ? "High foot traffic" : data.factors.footfall_index >= 50 ? "Moderate traffic" : "Low foot traffic"} color={footfallColor(data.factors.footfall_index)} icon="🚶" />
              <InsightCard title="Income Bracket" value={data.factors.income_bracket.replace(/-/g, " ")} color={incomeColor(data.factors.income_bracket)} icon="💷" />
              <InsightCard title="Transport Stops" value={`${data.factors.transport_stops} stops`} description="Within 400m" color={data.factors.transport_stops >= 5 ? "green" : data.factors.transport_stops >= 3 ? "amber" : "red"} icon="🚌" />
            </div>

            {/* Score breakdown */}
            <div id="section-breakdown" ref={stagger(3)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Scoring Breakdown</h3>
              <div className="space-y-3">
                {[
                  { label: "Competitor Density", weight: 30, desc: `${data.factors.competitor_count} competitor(s) — fewer is better` },
                  { label: "Footfall Index", weight: 30, desc: `${data.factors.footfall_index}/100 — higher is better` },
                  { label: "Income Bracket", weight: 25, desc: `${data.factors.income_bracket.replace(/-/g, " ")} — higher is better` },
                  { label: "Transport Access", weight: 15, desc: `${data.factors.transport_stops} stop(s) within 400m` },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-28 text-xs font-semibold text-gray-500 shrink-0">{item.label}</div>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${item.weight}%` }} />
                    </div>
                    <div className="w-10 text-xs text-gray-400 text-right">{item.weight}%</div>
                    <div className="hidden sm:block text-xs text-gray-400 w-48 truncate">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Guided Q&A */}
            <div id="section-qa" ref={stagger(4)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Common Questions</h3>
              <GuidedQA items={data.guided_qa} accentColor="green" />
            </div>

            {/* What-If Simulator */}
            <div id="section-whatif" ref={stagger(5)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-bold text-gray-800">What-If Simulator</h3>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">New</span>
              </div>
              <BusinessWhatIf data={data} />
            </div>

            {/* 2036 Forecast */}
            <div id="section-forecast" ref={stagger(6)}>
              <Forecast2036Card postcode={data.postcode} accentColor="#16a34a" />
            </div>

            {/* Community Signals */}
            <div id="section-signals" ref={stagger(7)}>
              <SignalsFeed postcode={data.postcode} />
            </div>

            {/* Map */}
            <div id="section-map" ref={stagger(8)} className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Location — {data.postcode}</h3>
              <MapView lat={data.lat} lng={data.lng} postcode={data.postcode} area={data.area} color="#16a34a" />
            </div>
          </>
        )}
      </div>

      {/* Chatbot overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(circle at center, rgba(251,191,36,0.07) 0%, transparent 65%)",
          opacity: overlayVisible ? 1 : 0,
          transition: overlayVisible ? "opacity 300ms ease" : "opacity 500ms ease",
          zIndex: 40,
        }}
      />

      <ChatBot
        postcode={postcode || undefined}
        role="business_owner"
        businessType={activeBusinessType}
        dashboardData={data as Record<string, unknown> | null}
        onAction={handleChatAction}
      />
    </div>
  );
}
