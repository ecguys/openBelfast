"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PostcodeInput from "@/components/PostcodeInput";
import ViabilityScore from "@/components/ViabilityScore";
import InsightCard from "@/components/InsightCard";
import GuidedQA from "@/components/GuidedQA";
import MapView from "@/components/MapView";
import { ResidentWhatIf } from "@/components/WhatIfSliders";
import Forecast2036Card from "@/components/Forecast2036Card";
import TalentScoreCard from "@/components/TalentScoreCard";
import SignalsFeed from "@/components/SignalsFeed";
import TopNav from "@/components/TopNav";
import ChatBot from "@/components/ChatBot";
import { useStaggeredReveal } from "@/hooks/useStaggeredReveal";
import { fetchInsights } from "@/lib/api";
import { ResidentInsightResponse } from "@/types";
import type { ChatAction } from "@/lib/chatbot";

type CardColor = "green" | "amber" | "red";

function crimeColor(rate: string): CardColor {
  if (["very-low", "low"].includes(rate)) return "green";
  if (rate === "moderate") return "amber";
  return "red";
}
function nhsColor(km: number): CardColor {
  if (km <= 1.0) return "green";
  if (km <= 2.0) return "amber";
  return "red";
}
function busColor(pct: number): CardColor {
  if (pct >= 80) return "green";
  if (pct >= 65) return "amber";
  return "red";
}
function depColor(idx: number): CardColor {
  if (idx <= 3) return "green";
  if (idx <= 6) return "amber";
  return "red";
}

export default function ResidentDashboard() {
  const [data, setData] = useState<ResidentInsightResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [postcode, setPostcode] = useState("");
  const [overlayVisible, setOverlayVisible] = useState(false);

  const router = useRouter();
  const { setRef: stagger, trigger: triggerReveal } = useStaggeredReveal();

  const handleSubmit = async (pc: string) => {
    setPostcode(pc);
    setLoading(true);
    setError("");
    try {
      const result = await fetchInsights({ postcode: pc, role: "resident" });
      setData(result as ResidentInsightResponse);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`Failed to load insights: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  // Trigger stagger animation when data loads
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
        router.push(`/dashboard/report?postcode=${encodeURIComponent(postcode)}&role=resident`);
      }
    },
    [router, postcode]
  );

  return (
    <div className="min-h-screen bg-blue-50">
      <TopNav postcode={postcode || undefined} role="resident" />
      {/* spacer for fixed nav */}
      <div className="h-12" />

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <Link href="/" className="inline-flex items-center gap-1 text-blue-200 hover:text-white text-sm mb-3 transition-colors">
            ← Back to roles
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">🏠</div>
            <div>
              <h1 className="text-2xl font-black leading-tight">Resident Dashboard</h1>
              <p className="text-blue-200 text-sm">Safety &amp; liveability insights by postcode</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">

        {/* Input */}
        <div id="section-input" ref={stagger(0)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
          <h2 className="text-base font-bold text-gray-800 mb-4">Enter your postcode</h2>
          <PostcodeInput role="resident" onSubmit={handleSubmit} loading={loading} />
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm leading-snug">
              {error}
              <br />
              <span className="text-xs text-red-400">
                Make sure the backend is running: <code>uvicorn main:app --reload</code> on port 8000
              </span>
            </div>
          )}
        </div>

        {data && (
          <>
            {/* Score overview */}
            <div id="section-score" ref={stagger(1)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ViabilityScore score={data.safety_score} label={data.label} title="Safety Score" accentColor="#3b82f6" />
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="font-mono font-bold text-2xl text-gray-800">{data.postcode}</span>
                    <span className="text-gray-400 text-sm">·</span>
                    <span className="text-gray-600 text-sm">{data.area}</span>
                  </div>
                  <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-4 ${
                    data.safety_score >= 75 ? "bg-green-100 text-green-700"
                    : data.safety_score >= 50 ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
                  }`}>{data.label}</span>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
                    {data.insights.map((ins, i) => (
                      <span key={i} className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-1 rounded-full">{ins}</span>
                    ))}
                  </div>
                  <Link href={`/dashboard/report?postcode=${encodeURIComponent(data.postcode)}&role=resident`} className="inline-flex items-center gap-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors">
                    🖨️ Generate Report
                  </Link>
                </div>
              </div>
            </div>

            {/* Factor grid */}
            <div id="section-factors" ref={stagger(2)} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InsightCard title="Crime Rate" value={data.factors.crime_rate.replace(/-/g, " ")} color={crimeColor(data.factors.crime_rate)} icon="🔒" />
              <InsightCard title="NHS Distance" value={`${data.factors.nhs_distance_km} km`} description={data.factors.nhs_distance_km <= 1.0 ? "Excellent access" : data.factors.nhs_distance_km <= 2.0 ? "Reasonable access" : "May require travel"} color={nhsColor(data.factors.nhs_distance_km)} icon="🏥" />
              <InsightCard title="Bus Reliability" value={`${data.factors.bus_reliability_pct}%`} description={data.factors.bus_reliability_pct >= 80 ? "Highly reliable" : data.factors.bus_reliability_pct >= 65 ? "Mostly on time" : "Frequent delays"} color={busColor(data.factors.bus_reliability_pct)} icon="🚌" />
              <InsightCard title="Deprivation" value={`${data.factors.deprivation_index} / 10`} description="Lower is better" color={depColor(data.factors.deprivation_index)} icon="📊" />
            </div>

            {/* Guided Q&A */}
            <div id="section-qa" ref={stagger(3)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Common Questions</h3>
              <GuidedQA items={data.guided_qa} accentColor="blue" />
            </div>

            {/* What-If Simulator */}
            <div id="section-whatif" ref={stagger(4)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-bold text-gray-800">What-If Simulator</h3>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">New</span>
              </div>
              <ResidentWhatIf data={data} />
            </div>

            {/* 2036 Forecast */}
            <div id="section-forecast" ref={stagger(5)}>
              <Forecast2036Card postcode={data.postcode} accentColor="#3b82f6" />
            </div>

            {/* Liveability — Talent Retention */}
            <div id="section-liveability" ref={stagger(6)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-base font-bold text-gray-800">Liveability</h3>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">New</span>
              </div>
              <TalentScoreCard postcode={data.postcode} />
            </div>

            {/* Community Signals */}
            <div id="section-signals" ref={stagger(7)}>
              <SignalsFeed postcode={data.postcode} />
            </div>

            {/* Map */}
            <div id="section-map" ref={stagger(8)} className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Location — {data.postcode}</h3>
              <MapView lat={data.lat} lng={data.lng} postcode={data.postcode} area={data.area} color="#3b82f6" />
            </div>
          </>
        )}
      </div>

      {/* Chatbot action overlay — pointer-events:none so it never blocks interaction */}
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
        role="resident"
        dashboardData={data as Record<string, unknown> | null}
        onAction={handleChatAction}
      />
    </div>
  );
}
