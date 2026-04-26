"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Stage = "hero" | "select";
type Role = "resident" | "business_owner" | "council";
type BusinessType = "salon" | "cafe" | "gym";

const VALID_POSTCODES = ["BT1 1AA", "BT9 5EW", "BT14 6NR", "BT4 3LJ", "BT12 6AH"];

const BUSINESS_TYPES: { value: BusinessType; label: string }[] = [
  { value: "salon", label: "💇 Hair Salon" },
  { value: "cafe", label: "☕ Café" },
  { value: "gym", label: "🏋️ Gym" },
];

const ROLES = [
  {
    id: "resident" as Role,
    emoji: "🏠",
    title: "Resident",
    tagline: "Is my area safe to live in?",
    description:
      "Safety scores, NHS access, crime trends, transport reliability, and liveability data for your postcode.",
    features: ["Safety Score", "NHS Distance", "Crime Trends", "Transport"],
    bg: "linear-gradient(135deg, #1e3a5f 0%, #1d4ed8 100%)",
    bgHover: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    accent: "#60a5fa",
    href: "/dashboard/resident",
  },
  {
    id: "business_owner" as Role,
    emoji: "🏢",
    title: "Business Owner",
    tagline: "Is this the right location?",
    description:
      "Viability scores, competitor density, footfall index, income bracket, and market potential.",
    features: ["Viability Score", "Competitor Count", "Footfall Index", "Income Bracket"],
    bg: "linear-gradient(135deg, #14532d 0%, #16a34a 100%)",
    bgHover: "linear-gradient(135deg, #166534 0%, #22c55e 100%)",
    accent: "#86efac",
    href: "/dashboard/business",
  },
  {
    id: "council" as Role,
    emoji: "🏛️",
    title: "Council Officer",
    tagline: "Where are services underdelivering?",
    description:
      "Investment priority map, service gaps, deprivation intelligence, and planning activity.",
    features: ["Service Gap Score", "Investment Map", "Deprivation Index", "Planning Activity"],
    bg: "linear-gradient(135deg, #3b0764 0%, #7e22ce 100%)",
    bgHover: "linear-gradient(135deg, #581c87 0%, #9333ea 100%)",
    accent: "#d8b4fe",
    href: "/dashboard/council",
  },
] as const;

const TOOLS = [
  { href: "/dashboard/compare", emoji: "⚖️", label: "Compare Postcodes" },
  { href: "/dashboard/leaderboard", emoji: "🏆", label: "City Rankings" },
  { href: "/dashboard/council", emoji: "💰", label: "Investment Map" },
  { href: "/dashboard/report", emoji: "🖨️", label: "Generate Report" },
];

export default function LandingPage() {
  const [stage, setStage] = useState<Stage>("hero");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [postcode, setPostcode] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("salon");
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleGetInsights = () => {
    const formatted = postcode.toUpperCase().trim();
    if (!VALID_POSTCODES.includes(formatted)) {
      setError(`Use a demo postcode: ${VALID_POSTCODES.join(" · ")}`);
      return;
    }
    if (!selectedRole) {
      setError("Please select a role first.");
      return;
    }

    try {
      localStorage.setItem(
        "ob_session",
        JSON.stringify({
          role: selectedRole,
          postcode: formatted,
          businessType: selectedRole === "business_owner" ? businessType : null,
          timestamp: Date.now(),
        })
      );
    } catch {
      // localStorage unavailable — continue anyway
    }

    const roleToHref: Record<Role, string> = {
      resident: "/dashboard/resident",
      business_owner: "/dashboard/business",
      council: "/dashboard/council",
    };
    router.push(roleToHref[selectedRole]);
  };

  const panelFlex = (roleId: Role): number => {
    if (!selectedRole) return 1;
    if (roleId === selectedRole) return 3;
    return 0.55;
  };

  return (
    <div className="min-h-screen bg-slate-950 overflow-x-hidden">
      {/* ────────────────── STAGE 1 — HERO ────────────────── */}
      {stage === "hero" && (
        <div className="min-h-screen flex flex-col items-center justify-center relative px-6 py-20">
          {/* Background grid */}
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          {/* Radial glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(59,130,246,0.12) 0%, transparent 70%)",
            }}
          />

          <div
            className="relative text-center max-w-2xl mx-auto"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.7s ease, transform 0.7s ease",
            }}
          >
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 bg-blue-900/50 border border-blue-700/40 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-8 uppercase tracking-widest"
              style={{ transitionDelay: "100ms" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              Belfast · Civic Intelligence Platform
            </div>

            {/* Title */}
            <h1
              className="text-6xl sm:text-7xl lg:text-8xl font-black text-white leading-none tracking-tight mb-5"
              style={{
                opacity: mounted ? 1 : 0,
                transition: "opacity 0.7s ease 200ms",
              }}
            >
              Open
              <br />
              <span
                className="text-blue-400"
                style={{
                  opacity: mounted ? 1 : 0,
                  transition: "opacity 0.7s ease 380ms",
                }}
              >
                Belfast
              </span>
            </h1>

            {/* Subtitle */}
            <p
              className="text-lg sm:text-xl text-slate-400 max-w-md mx-auto leading-relaxed mb-3"
              style={{
                opacity: mounted ? 1 : 0,
                transition: "opacity 0.6s ease 500ms",
              }}
            >
              Postcode-level intelligence for residents, businesses, and council officers.
            </p>
            <p
              className="text-sm text-slate-600 mb-12"
              style={{
                opacity: mounted ? 1 : 0,
                transition: "opacity 0.6s ease 600ms",
              }}
            >
              No AI · No guesswork · Pure deterministic data scoring
            </p>

            {/* CTA */}
            <div
              style={{
                opacity: mounted ? 1 : 0,
                transition: "opacity 0.6s ease 750ms",
              }}
            >
              <button
                onClick={() => setStage("select")}
                className="group inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-200 hover:shadow-2xl hover:shadow-blue-500/25 hover:-translate-y-0.5"
              >
                Explore Belfast
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Scroll hint */}
          <p className="absolute bottom-8 text-slate-700 text-xs">
            5 Belfast postcodes · 3 user roles · 10+ data features
          </p>
        </div>
      )}

      {/* ────────────────── STAGE 2 — ROLE SELECT ────────────────── */}
      {stage === "select" && (
        <div className="min-h-screen flex flex-col">
          {/* Mini top bar */}
          <div className="border-b border-slate-800 px-5 py-3 flex items-center justify-between">
            <button
              onClick={() => {
                setStage("hero");
                setSelectedRole(null);
                setError("");
              }}
              className="flex items-center gap-1.5 text-slate-500 hover:text-white text-sm transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Open Belfast
            </button>
            <p className="text-slate-600 text-xs">
              {selectedRole ? "Enter your postcode →" : "Click a panel to select your role"}
            </p>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col px-4 sm:px-6 py-8 max-w-5xl mx-auto w-full">
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                Who are you?
              </h2>
              <p className="text-slate-500 text-sm">
                Click a panel to expand it, then enter your Belfast postcode
              </p>
            </div>

            {/* ── Expanding panels ── */}
            <div
              className="flex flex-col sm:flex-row gap-3"
              style={{ minHeight: "320px" }}
            >
              {ROLES.map((r) => {
                const isSelected = selectedRole === r.id;
                const isOther = selectedRole !== null && !isSelected;

                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      setSelectedRole(isSelected ? null : r.id);
                      setError("");
                    }}
                    className="relative rounded-2xl cursor-pointer overflow-hidden border transition-all duration-75"
                    style={{
                      flex: panelFlex(r.id),
                      minHeight: "100px",
                      transition:
                        "flex 0.48s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease, border-color 0.3s ease",
                      background: isSelected ? r.bgHover : r.bg,
                      borderColor: isSelected
                        ? "rgba(255,255,255,0.25)"
                        : "rgba(255,255,255,0.06)",
                      opacity: isOther ? 0.65 : 1,
                    }}
                  >
                    <div className="absolute inset-0 p-5 flex flex-col">
                      {/* Emoji icon */}
                      <span className="text-3xl mb-2 select-none">{r.emoji}</span>

                      {/* Title */}
                      <h3
                        className="font-black text-white leading-tight"
                        style={{
                          fontSize: isOther ? "0.85rem" : "1.2rem",
                          transition: "font-size 0.3s ease",
                        }}
                      >
                        {r.title}
                      </h3>

                      {/* Expanded content */}
                      {!isOther && (
                        <div
                          style={{
                            opacity: isSelected || !selectedRole ? 1 : 0,
                            transition: "opacity 0.3s ease 0.1s",
                          }}
                        >
                          <p
                            className="text-xs italic mt-1 mb-2"
                            style={{ color: r.accent, opacity: 0.9 }}
                          >
                            {r.tagline}
                          </p>
                          {isSelected && (
                            <p className="text-xs text-white/60 leading-relaxed mb-3">
                              {r.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-1 mb-3">
                            {r.features.map((f) => (
                              <span
                                key={f}
                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{
                                  background: "rgba(255,255,255,0.15)",
                                  color: r.accent,
                                }}
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── Input form (only when selected) ── */}
                      {isSelected && (
                        <div
                          className="mt-auto"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Business type pills */}
                          {r.id === "business_owner" && (
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {BUSINESS_TYPES.map((bt) => (
                                <button
                                  key={bt.value}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setBusinessType(bt.value);
                                  }}
                                  className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all ${
                                    businessType === bt.value
                                      ? "bg-white text-green-800 shadow"
                                      : "bg-white/20 text-white hover:bg-white/30"
                                  }`}
                                >
                                  {bt.label}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Postcode + submit */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={postcode}
                              onChange={(e) => {
                                setPostcode(e.target.value.toUpperCase());
                                setError("");
                              }}
                              onKeyDown={(e) => e.key === "Enter" && handleGetInsights()}
                              placeholder="BT1 1AA"
                              maxLength={8}
                              className="flex-1 px-3 py-2.5 rounded-xl text-sm font-mono font-bold bg-white/20 text-white placeholder-white/40 border border-white/20 focus:outline-none focus:bg-white/25 focus:border-white/40 uppercase"
                            />
                            <button
                              onClick={handleGetInsights}
                              className="bg-white text-slate-900 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-white/90 transition-colors whitespace-nowrap shadow"
                            >
                              Go →
                            </button>
                          </div>

                          {error && (
                            <p className="text-white/70 text-xs mt-1.5 leading-snug">
                              {error}
                            </p>
                          )}
                          <p className="text-white/30 text-xs mt-1.5">
                            Demo: BT1 · BT9 · BT14 · BT4 · BT12
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Advanced Tools row ── */}
            <div className="mt-10">
              <p className="text-center text-slate-600 text-xs uppercase tracking-widest mb-4">
                Advanced Tools
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TOOLS.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-xl p-3 flex items-center gap-2.5 transition-all hover:shadow-lg group"
                  >
                    <span className="text-xl">{tool.emoji}</span>
                    <span className="text-xs font-semibold text-slate-400 group-hover:text-white transition-colors">
                      {tool.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <p className="text-center text-slate-700 text-xs mt-10">
              Demo data only · 5 Belfast postcodes · No live data feeds
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
