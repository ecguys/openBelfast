"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface TopNavProps {
  postcode?: string;
  role?: string;
}

const TOOLS = [
  { label: "Compare Postcodes", emoji: "⚖️", href: "/dashboard/compare" },
  { label: "City Rankings", emoji: "🏆", href: "/dashboard/leaderboard" },
  { label: "Generate Report", emoji: "🖨️", action: "report" },
  { label: "Investment Map", emoji: "💰", action: "section-investment", scroll: true },
  { label: "2036 Forecast", emoji: "🔮", action: "section-forecast", scroll: true },
  { label: "Area Signals", emoji: "📡", action: "section-signals", scroll: true },
] as const;

export default function TopNav({ postcode, role }: TopNavProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const handleTool = (tool: (typeof TOOLS)[number]) => {
    setOpen(false);
    if ("href" in tool) {
      router.push(tool.href);
      return;
    }
    if (tool.action === "report") {
      if (postcode && role) {
        router.push(
          `/dashboard/report?postcode=${encodeURIComponent(postcode)}&role=${role}`
        );
      }
      return;
    }
    if ("scroll" in tool && tool.scroll) {
      const el = document.getElementById(tool.action);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm font-black text-gray-800 hover:text-blue-600 transition-colors"
        >
          <span className="text-blue-600">Open</span>
          <span>Belfast</span>
          {postcode && (
            <span className="ml-1.5 font-mono text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
              {postcode}
            </span>
          )}
        </Link>

        {/* Advanced Tools dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Advanced Tools
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {open && (
            <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50">
              {TOOLS.map((tool) => (
                <button
                  key={tool.label}
                  onClick={() => handleTool(tool)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-base">{tool.emoji}</span>
                  {tool.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
