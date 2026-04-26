// Pure pattern-matching chatbot brain — no LLM, no API calls.
// Reads dashboardData (the full API response object) to generate data-driven replies.

export type ChatActionType = "scroll" | "navigate" | "highlight" | "open_tool";

export interface ChatAction {
  type: ChatActionType;
  target: string;
}

export interface ChatResponse {
  message: string;
  action: ChatAction | null;
  suggestions: string[];
}

export type DashboardData = Record<string, unknown> | null;

// ── helpers ───────────────────────────────────────────────────────────────────

function factors(data: DashboardData): Record<string, unknown> {
  return (data?.factors as Record<string, unknown>) ?? {};
}

function str(data: DashboardData, key: string): string | undefined {
  return factors(data)[key] as string | undefined;
}

function num(data: DashboardData, key: string): number | undefined {
  return factors(data)[key] as number | undefined;
}

function topLevel(data: DashboardData, key: string): unknown {
  return data?.[key];
}

// ── intent table ──────────────────────────────────────────────────────────────

interface Intent {
  patterns: string[];
  build: (data: DashboardData) => ChatResponse;
}

const INTENTS: Intent[] = [
  // ── Safety / Crime ──
  {
    patterns: ["safe", "crime", "dangerous", "security", "risk", "unsafe"],
    build: (data) => {
      const rate = str(data, "crime_rate");
      return {
        message: rate
          ? `Crime rate here is ${rate.replace(/-/g, " ")}. ${
              ["very-low", "low"].includes(rate)
                ? "This is one of Belfast's safer areas — low incident reports."
                : rate === "moderate"
                ? "Moderate crime levels — exercise normal precautions."
                : "This area has elevated crime rates. Stay aware of surroundings."
            }`
          : "Check the safety score card for crime and risk data.",
        action: { type: "scroll", target: "section-score" },
        suggestions: [
          "How close is the nearest NHS?",
          "Is public transport reliable?",
          "What is the deprivation level?",
        ],
      };
    },
  },

  // ── NHS / Health ──
  {
    patterns: ["nhs", "hospital", "doctor", "gp", "health", "medical", "clinic"],
    build: (data) => {
      const km = num(data, "nhs_distance_km");
      return {
        message: km !== undefined
          ? `The nearest NHS facility is ${km}km away. ${
              km <= 1.0
                ? "Excellent access — within easy walking distance."
                : km <= 2.0
                ? "Reasonable access — a short bus or cycle ride."
                : "Healthcare requires travel — plan ahead for appointments."
            }`
          : "NHS distance data is in the factors section.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "Is the area safe?",
          "What is bus reliability?",
          "Show full liveability score",
        ],
      };
    },
  },

  // ── Transport / Bus ──
  {
    patterns: ["bus", "transport", "travel", "commute", "stop", "transit", "route"],
    build: (data) => {
      const pct = num(data, "bus_reliability_pct");
      const stops = num(data, "transport_stops");
      return {
        message: pct !== undefined
          ? `Bus services run at ${pct}% reliability here. ${
              pct >= 80
                ? "Highly dependable for daily commuting."
                : pct >= 65
                ? "Acceptable — occasional delays expected."
                : "Transport reliability is a concern — allow extra time."
            }${stops !== undefined ? ` There are ${stops} stop(s) nearby.` : ""}`
          : "Transport details are in the factors section.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "How safe is this area?",
          "Show NHS access",
          "What is the 2036 forecast?",
        ],
      };
    },
  },

  // ── Competitors ──
  {
    patterns: ["competitor", "competition", "rival", "other business", "nearby shop"],
    build: (data) => {
      const count = num(data, "competitor_count");
      return {
        message: count !== undefined
          ? `There are ${count} direct competitor(s) within 500m. ${
              count <= 1
                ? "Very low competition — strong opportunity."
                : count <= 3
                ? "Manageable competition — differentiation is key."
                : "Significant competition — a clear USP is essential."
            }`
          : "Competitor data is shown in the factors section.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "Is footfall high here?",
          "Can customers afford my service?",
          "Show viability score",
        ],
      };
    },
  },

  // ── Footfall / Foot traffic ──
  {
    patterns: ["footfall", "foot traffic", "pedestrian", "busy", "customer", "walk-in"],
    build: (data) => {
      const idx = num(data, "footfall_index");
      return {
        message: idx !== undefined
          ? `Footfall index is ${idx}/100. ${
              idx >= 70
                ? "High foot traffic — great for walk-in businesses."
                : idx >= 50
                ? "Moderate footfall — steady but not a hotspot."
                : "Low foot traffic. Marketing investment will be essential."
            }`
          : "Footfall data is in the factors section.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "How many competitors are there?",
          "What is the income level?",
          "Show the what-if simulator",
        ],
      };
    },
  },

  // ── Income / Spending power ──
  {
    patterns: ["income", "spending", "afford", "wealth", "salary", "purchasing", "bracket"],
    build: (data) => {
      const bracket = str(data, "income_bracket");
      return {
        message: bracket
          ? `Income bracket here is ${bracket.replace(/-/g, " ")}. ${
              ["high", "medium-high"].includes(bracket)
                ? "Residents have strong spending power — good for premium services."
                : bracket === "medium"
                ? "Average spending power — standard pricing will work."
                : "Price sensitivity is high — value-focused positioning recommended."
            }`
          : "Income data is in the factors card.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "Is foot traffic high?",
          "Show competitors",
          "What is the viability score?",
        ],
      };
    },
  },

  // ── Deprivation ──
  {
    patterns: ["deprivation", "poverty", "deprived", "disadvantaged", "deprivation index"],
    build: (data) => {
      const idx = num(data, "deprivation_index");
      return {
        message: idx !== undefined
          ? `Deprivation index is ${idx}/10. ${
              idx <= 3
                ? "Low deprivation — a well-resourced area."
                : idx <= 6
                ? "Moderate deprivation — some resource gaps present."
                : "High deprivation — significant investment is needed."
            }`
          : "Deprivation data is shown in the factors section.",
        action: { type: "scroll", target: "section-factors" },
        suggestions: [
          "Show investment priority",
          "What is the safety score?",
          "Show 2036 forecast",
        ],
      };
    },
  },

  // ── Forecast / 2036 / Future ──
  {
    patterns: ["forecast", "future", "2036", "project", "trend", "growth", "ten year", "10 year"],
    build: () => ({
      message:
        "The 2036 forecast projects safety and viability based on planning activity and deprivation trends over 10 years. Scroll down to see the full projection.",
      action: { type: "scroll", target: "section-forecast" },
      suggestions: [
        "What drives the forecast?",
        "Show investment priority",
        "Compare with other areas",
      ],
    }),
  },

  // ── Signals / Community news ──
  {
    patterns: ["signal", "news", "update", "community", "recent", "happening", "change", "event", "latest"],
    build: () => ({
      message:
        "The live signals feed shows recent planning approvals, transport changes, business registrations, and service concerns for this postcode.",
      action: { type: "scroll", target: "section-signals" },
      suggestions: [
        "Show the 2036 forecast",
        "Any transport updates?",
        "What is the deprivation level?",
      ],
    }),
  },

  // ── Investment / Council ──
  {
    patterns: ["invest", "priority", "council", "fund", "budget", "resource", "regeneration"],
    build: () => ({
      message:
        "The Investment Priority Map scores all Belfast demo areas by deprivation, population pressure, and service gaps. Head to the Council dashboard for a city-wide view.",
      action: { type: "navigate", target: "/dashboard/council" },
      suggestions: [
        "Show service gaps",
        "What is the deprivation level?",
        "Compare with other areas",
      ],
    }),
  },

  // ── Overall score ──
  {
    patterns: ["score", "viability", "safety", "rating", "overall", "result", "how good", "grade"],
    build: (data) => {
      const score =
        (topLevel(data, "viability_score") as number | undefined) ??
        (topLevel(data, "safety_score") as number | undefined) ??
        (topLevel(data, "service_gap_score") as number | undefined);
      const label = (topLevel(data, "label") as string) ?? "—";
      return {
        message: score !== undefined
          ? `The overall score for this postcode is ${score}/100 — rated ${label}. Scroll up to see the full score ring and breakdown.`
          : "The score is displayed at the top of this dashboard.",
        action: { type: "scroll", target: "section-score" },
        suggestions: [
          "Why is the score this level?",
          "Show the what-if simulator",
          "Generate a report",
        ],
      };
    },
  },

  // ── Compare ──
  {
    patterns: ["compare", "versus", "vs", "better than", "best area", "which postcode", "rank"],
    build: () => ({
      message:
        "You can compare up to 3 Belfast postcodes side by side. Head to the Compare Areas tool for a full breakdown with a shared map.",
      action: { type: "navigate", target: "/dashboard/compare" },
      suggestions: [
        "Show city rankings",
        "Generate a report",
        "What is the forecast?",
      ],
    }),
  },

  // ── Report / Print ──
  {
    patterns: ["report", "print", "download", "pdf", "export", "save", "share"],
    build: () => ({
      message:
        "You can generate a print-ready PDF report for this postcode. Click 'Generate Report' in the score card or use the Advanced Tools menu in the top navigation.",
      action: { type: "open_tool", target: "report" },
      suggestions: [
        "Compare with other areas",
        "Show city rankings",
        "View 2036 forecast",
      ],
    }),
  },

  // ── What-If ──
  {
    patterns: ["what if", "what-if", "simulator", "scenario", "if i", "hypothetical", "change factor"],
    build: () => ({
      message:
        "The What-If Simulator lets you drag sliders to adjust competitors, footfall, or transport and watch the score update live — no API call needed.",
      action: { type: "scroll", target: "section-whatif" },
      suggestions: [
        "Show current score",
        "What drives viability?",
        "Show 2036 forecast",
      ],
    }),
  },

  // ── Talent / Young professionals ──
  {
    patterns: ["talent", "young professional", "graduate", "retain", "brain drain", "cowork", "broadband"],
    build: () => ({
      message:
        "The Talent Retention Score measures how well this area keeps young professionals — broadband speed, co-working, hospitality, housing affordability, and graduate employers.",
      action: { type: "scroll", target: "section-liveability" },
      suggestions: [
        "Show the safety score",
        "What is the income level?",
        "Show 2036 forecast",
      ],
    }),
  },
];

// ── Fallback ──────────────────────────────────────────────────────────────────

const FALLBACK: ChatResponse = {
  message:
    "I can help you understand this postcode's data. Try asking about safety, transport, footfall, the 2036 forecast, or investment priorities.",
  action: null,
  suggestions: [
    "Is this area safe?",
    "Show the 2036 forecast",
    "What are the live signals?",
    "How does this compare to other areas?",
  ],
};

// ── Public API ────────────────────────────────────────────────────────────────

export function processMessage(
  input: string,
  data: DashboardData
): ChatResponse {
  const lower = input.toLowerCase();
  for (const intent of INTENTS) {
    if (intent.patterns.some((p) => lower.includes(p))) {
      return intent.build(data);
    }
  }
  return FALLBACK;
}

export const INITIAL_SUGGESTIONS: string[] = [
  "Is this area safe?",
  "Show the 2036 forecast",
  "What are the live signals?",
  "How does this compare to other areas?",
];
