"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PostcodeInput from "@/components/PostcodeInput";
import ViabilityScore from "@/components/ViabilityScore";
import InsightCard from "@/components/InsightCard";
import GuidedQA from "@/components/GuidedQA";
import MapView from "@/components/MapView";
import MapViewHeatmap, { HeatmapPoint } from "@/components/MapViewHeatmap";
import InvestmentMap from "@/components/InvestmentMap";
import Forecast2036Card from "@/components/Forecast2036Card";
import SignalsFeed from "@/components/SignalsFeed";
import TopNav from "@/components/TopNav";
import ChatBot from "@/components/ChatBot";
import { useStaggeredReveal } from "@/hooks/useStaggeredReveal";
import { fetchInsights, fetchLeaderboard } from "@/lib/api";
import { CouncilInsightResponse } from "@/types";
import type { ChatAction } from "@/lib/chatbot";

type CardColor = "green" | "amber" | "red" | "purple";

function depColor(idx: number): CardColor {
  if (idx <= 3) return "green";
  if (idx <= 6) return "amber";
  return "red";
}
function servicesColor(count: number): CardColor {
  if (count >= 4) return "green";
  if (count >= 3) return "amber";
  return "red";
}
function planningColor(count: number): CardColor {
  if (count >= 4) return "green";
  if (count >= 2) return "amber";
  return "red";
}
function densityColor(density: string): CardColor {
  if (density === "high") return "red";
  if (density === "medium") return "amber";
  return "green";
}

const GAP_LABEL_COLORS: Record<string, string> = {
  "Critically Underserved": "bg-red-100 text-red-700",
  Underserved: "bg-amber-100 text-amber-700",
  "Partially Served": "bg-yellow-100 text-yellow-700",
  "Well Served": "bg-green-100 text-green-700",
};

export default function CouncilDashboard() {
  const [data, setData] = useState<CouncilInsightResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [postcode, setPostcode] = useState("");
  const [tab, setTab] = useState<"investment" | "single" | "cityview">("investment");
  const [heatmapPoints, setHeatmapPoints] = useState<HeatmapPoint[]>([]);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);

  const router = useRouter();
  const { setRef: stagger, trigger: triggerReveal } = useStaggeredReveal();

  const loadCityView = async () => {
    setHeatmapLoading(true);
    try {
      const res = await fetchLeaderboard("council");
      const points: HeatmapPoint[] = res.rankings.map((e, i) => ({
        lat: e.lat, lng: e.lng, postcode: e.postcode, area: e.area,
        score: e.score, label: e.label, role: "council" as const, rank: i + 1,
      }));
      setHeatmapPoints(points);
    } catch {
      // silently fall back
    } finally {
      setHeatmapLoading(false);
    }
  };

  const handleSubmit = async (pc: string) => {
    setPostcode(pc);
    setLoading(true);
    setError("");
    try {
      const result = await fetchInsights({ postcode: pc, role: "council" });
      setData(result as CouncilInsightResponse);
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
        router.push(`/dashboard/report?postcode=${encodeURIComponent(postcode)}&role=council`);
      }
    },
    [router, postcode]
  );

  return (
    <div className="min-h-screen bg-purple-50">
      <TopNav postcode={postcode || undefined} role="council" />
      <div className="h-12" />

      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <Link href="/" className="inline-flex items-center gap-1 text-purple-200 hover:text-white text-sm mb-3 transition-colors">
            ← Back to roles
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">🏛️</div>
            <div>
              <h1 className="text-2xl font-black leading-tight">Council Dashboard</h1>
              <p className="text-purple-200 text-sm">Service gaps &amp; deprivation intelligence by postcode</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">

        {/* Tab switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("investment")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${tab === "investment" ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"}`}
          >
            💰 City Investment Map
            <span className="ml-1.5 text-xs bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full font-semibold">New</span>
          </button>
          <button
            onClick={() => setTab("single")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${tab === "single" ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"}`}
          >
            📍 Single Postcode
          </button>
          <button
            onClick={() => { setTab("cityview"); if (heatmapPoints.length === 0) loadCityView(); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${tab === "cityview" ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"}`}
          >
            🗺️ City Overview
          </button>
        </div>

        {/* ── Investment Map tab ── */}
        {tab === "investment" && (
          <div id="section-investment" className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
            <h2 className="text-base font-bold text-gray-800 mb-1">Belfast Investment Priority Map</h2>
            <p className="text-xs text-gray-400 mb-5">Click any circle for details · Ranked list below map</p>
            <InvestmentMap />
          </div>
        )}

        {/* ── City Overview tab ── */}
        {tab === "cityview" && (
          <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
            <h2 className="text-base font-bold text-gray-800 mb-1">Belfast Service Gap — City Overview</h2>
            <p className="text-xs text-gray-400 mb-4">All demo postcodes mapped by service gap score. Larger/redder circles = more underserved.</p>
            {heatmapLoading ? (
              <div className="h-[400px] bg-gray-50 rounded-xl flex items-center justify-center">
                <p className="text-gray-400 text-sm">Loading city data…</p>
              </div>
            ) : (
              <MapViewHeatmap points={heatmapPoints} />
            )}
            {heatmapPoints.length > 0 && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2">
                {heatmapPoints.map((p, i) => (
                  <div key={p.postcode} className={`text-center p-2 rounded-lg border ${p.score >= 70 ? "bg-red-50 border-red-200" : p.score >= 50 ? "bg-orange-50 border-orange-200" : p.score >= 30 ? "bg-amber-50 border-amber-200" : "bg-green-50 border-green-200"}`}>
                    <p className="text-base">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</p>
                    <p className="font-mono font-bold text-xs text-gray-700">{p.postcode}</p>
                    <p className="text-xs text-gray-500">{p.area}</p>
                    <p className={`text-sm font-black mt-1 ${p.score >= 70 ? "text-red-600" : p.score >= 50 ? "text-orange-500" : p.score >= 30 ? "text-amber-500" : "text-green-600"}`}>{p.score}</p>
                    <p className="text-xs text-gray-400">{p.label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Single Postcode tab ── */}
        {tab === "single" && (
          <div id="section-input" ref={stagger(0)} className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
            <h2 className="text-base font-bold text-gray-800 mb-4">Enter a postcode to analyse</h2>
            <PostcodeInput role="council" onSubmit={handleSubmit} loading={loading} />
            {error && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm leading-snug">
                {error}
                <br />
                <span className="text-xs text-red-400">Make sure the backend is running: <code>uvicorn main:app --reload</code> on port 8000</span>
              </div>
            )}
          </div>
        )}

        {tab === "single" && data && (
          <>
            {/* Score overview */}
            <div id="section-score" ref={stagger(1)} className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ViabilityScore score={data.service_gap_score} label={data.label} title="Service Gap Score" accentColor="#9333ea" />
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="font-mono font-bold text-2xl text-gray-800">{data.postcode}</span>
                    <span className="text-gray-400 text-sm">·</span>
                    <span className="text-gray-600 text-sm">{data.area}</span>
                  </div>
                  <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${GAP_LABEL_COLORS[data.label] || "bg-gray-100 text-gray-700"}`}>
                    {data.label}
                  </span>
                  <p className="text-sm text-gray-500 mb-4">Higher score = greater service gap · Prioritise areas scoring 50+</p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mb-4">
                    {data.insights.map((ins, i) => (
                      <span key={i} className="text-xs bg-purple-50 text-purple-700 border border-purple-100 px-2.5 py-1 rounded-full">{ins}</span>
                    ))}
                  </div>
                  <Link href={`/dashboard/report?postcode=${encodeURIComponent(data.postcode)}&role=council`} className="inline-flex items-center gap-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg transition-colors">
                    🖨️ Generate Report
                  </Link>
                </div>
              </div>
            </div>

            {/* Deprivation alert */}
            {data.factors.deprivation_index >= 7 && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                <span className="text-red-500 text-lg mt-0.5">⚠️</span>
                <div>
                  <p className="text-red-700 font-semibold text-sm">High Deprivation Alert</p>
                  <p className="text-red-600 text-xs mt-0.5">
                    This area has a deprivation index of {data.factors.deprivation_index}/10. Immediate resource allocation review recommended.
                  </p>
                </div>
              </div>
            )}

            {/* Factor grid */}
            <div id="section-factors" ref={stagger(2)} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <InsightCard title="Deprivation Index" value={`${data.factors.deprivation_index} / 10`} description="Lower is better" color={depColor(data.factors.deprivation_index)} icon="📉" />
              <InsightCard title="Active Services" value={`${data.factors.active_services} services`} description="Currently operating" color={servicesColor(data.factors.active_services)} icon="🏥" />
              <InsightCard title="Planning Apps" value={`${data.factors.planning_applications} apps`} description="Last 12 months" color={planningColor(data.factors.planning_applications)} icon="📋" />
              <InsightCard title="Population Density" value={data.factors.population_density} description="Area density level" color={densityColor(data.factors.population_density)} icon="👥" />
            </div>

            {/* Gap score breakdown */}
            <div id="section-breakdown" ref={stagger(3)} className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Gap Score Factors</h3>
              <div className="space-y-3">
                {[
                  { label: "Deprivation Level", weight: 40, value: data.factors.deprivation_index, max: 10, unit: "/ 10" },
                  { label: "Service Shortfall", weight: 30, value: 5 - data.factors.active_services, max: 5, unit: "gap units" },
                  { label: "Planning Inactivity", weight: 15, value: 5 - data.factors.planning_applications, max: 5, unit: "inactive units" },
                  { label: "Population Pressure", weight: 15, value: data.factors.population_density, max: null, unit: "" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className="w-36 text-xs font-semibold text-gray-500 shrink-0">{item.label}</div>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${item.weight}%` }} />
                    </div>
                    <div className="w-10 text-xs text-gray-400 text-right">{item.weight}%</div>
                    <div className="hidden sm:block text-xs text-gray-400 w-36">
                      {item.max ? `${item.value} ${item.unit}` : `${item.value} density`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Guided Q&A */}
            <div id="section-qa" ref={stagger(4)} className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Officer Questions</h3>
              <GuidedQA items={data.guided_qa} accentColor="purple" />
            </div>

            {/* 2036 Forecast */}
            <div id="section-forecast" ref={stagger(5)}>
              <Forecast2036Card postcode={data.postcode} accentColor="#9333ea" />
            </div>

            {/* Community Signals */}
            <div id="section-signals" ref={stagger(6)}>
              <SignalsFeed postcode={data.postcode} />
            </div>

            {/* Map */}
            <div id="section-map" ref={stagger(7)} className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
              <h3 className="text-base font-bold text-gray-800 mb-4">Location — {data.postcode}</h3>
              <MapView lat={data.lat} lng={data.lng} postcode={data.postcode} area={data.area} color="#9333ea" />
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
        role="council"
        dashboardData={data as Record<string, unknown> | null}
        onAction={handleChatAction}
      />
    </div>
  );
}
