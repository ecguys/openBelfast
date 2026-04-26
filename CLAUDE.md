# Open Belfast — Project Bible

## What This App Does
Open Belfast is a postcode-based civic intelligence platform for Belfast.
A user selects their role, enters a Belfast postcode, and receives 
role-specific data insights and a viability score. No LLM. No AI chatbot.
Fast, deterministic, scoring-based logic only.

## User Roles
- **Resident** — safety score, nearby NHS services, transport reliability, 
  bin collection, crime trends
- **Business Owner** — viability score for a chosen business type 
  (e.g. salon, cafe, gym), competitor count, footfall index, 
  income bracket, recommendation
- **Council Officer** — service gap heatmap, underserved area flags, 
  planning application density, deprivation index

## Core User Flow
1. Landing page → select role
2. Enter Belfast postcode + (if business owner) select business type
3. POST /api/insights → returns scored, role-specific JSON
4. Role-specific dashboard renders the result
5. Guided Q&A panel — pre-written questions per role, answers 
   computed from mock data, NO LLM

## Scoring Logic (Business Owner Viability Score)
Score 0–100 based on 4 weighted factors:
- Competitor density: fewer competitors = higher score (weight: 30%)
- Footfall index: higher footfall = higher score (weight: 30%)
- Income bracket: higher income = higher score (weight: 25%)
- Transport access: more stops nearby = higher score (weight: 15%)
Result: score + label (Poor / Moderate / Good / Excellent)

## Tech Stack
- Frontend: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- Backend: FastAPI (Python)
- Data: Mock JSON files in /backend/mock_data/ (swap to PostgreSQL later)
- Maps: Leaflet.js (free, no API key needed)
- Auth: NextAuth.js with credentials provider (mock users)
- No external AI/LLM APIs

## Project Structure
open-belfast/
├── CLAUDE.md                          ← this file
├── frontend/                          ← Next.js app
│   ├── app/
│   │   ├── page.tsx                   ← landing + role selection
│   │   ├── dashboard/
│   │   │   ├── resident/page.tsx
│   │   │   ├── business/page.tsx
│   │   │   └── council/page.tsx
│   │   ├── api/
│   │   │   └── auth/[...nextauth]/route.ts
│   │   └── layout.tsx
│   ├── components/
│   │   ├── PostcodeInput.tsx
│   │   ├── ViabilityScore.tsx
│   │   ├── InsightCard.tsx
│   │   ├── GuidedQA.tsx
│   │   └── MapView.tsx
│   ├── lib/
│   │   └── api.ts                     ← fetch helpers to FastAPI
│   └── types/
│       └── index.ts                   ← shared TypeScript types
├── backend/                           ← FastAPI app
│   ├── main.py                        ← FastAPI entry point
│   ├── routers/
│   │   └── insights.py                ← /api/insights endpoint
│   ├── services/
│   │   └── scoring.py                 ← viability scoring logic
│   ├── mock_data/
│   │   ├── postcodes.json             ← mock postcode data
│   │   ├── businesses.json            ← competitor mock data
│   │   └── services.json              ← NHS/transport mock data
│   └── models/
│       └── schemas.py                 ← Pydantic request/response models
└── README.md

## API Contract

### POST /api/insights
Request:
{
  "postcode": "BT1 1AA",
  "role": "business_owner",       // "resident" | "business_owner" | "council"
  "business_type": "salon"        // only required for business_owner role
}

Response (business_owner):
{
  "postcode": "BT1 1AA",
  "role": "business_owner",
  "viability_score": 67,
  "label": "Good",
  "factors": {
    "competitor_count": 2,
    "footfall_index": 74,
    "income_bracket": "medium-high",
    "transport_stops": 5
  },
  "recommendation": "This area shows good potential for a salon.",
  "insights": [
    "2 competing salons within 500m",
    "High footfall from nearby bus stops",
    "Above-average household income in this postcode"
  ],
  "guided_qa": [
    {
      "question": "Is foot traffic high here?",
      "answer": "Yes — 5 bus stops within 400m suggest strong daily footfall."
    }
  ]
}

Response (resident):
{
  "postcode": "BT1 1AA",
  "role": "resident",
  "safety_score": 72,
  "label": "Safe",
  "factors": {
    "crime_rate": "low",
    "nhs_distance_km": 1.2,
    "bus_reliability_pct": 84,
    "deprivation_index": 3
  },
  "insights": [...],
  "guided_qa": [...]
}

Response (council):
{
  "postcode": "BT1 1AA",
  "role": "council",
  "service_gap_score": 45,
  "label": "Underserved",
  "factors": {
    "planning_applications": 3,
    "deprivation_index": 7,
    "active_services": 2,
    "population_density": "high"
  },
  "insights": [...],
  "guided_qa": [...]
}

## Mock Data Format (postcodes.json)
{
  "BT1 1AA": {
    "area": "City Centre",
    "population_density": "high",
    "income_bracket": "medium-high",
    "deprivation_index": 3,
    "crime_rate": "low",
    "footfall_index": 82,
    "transport_stops": 7,
    "nhs_distance_km": 0.8,
    "bus_reliability_pct": 88,
    "planning_applications": 5,
    "active_services": 4,
    "lat": 54.5973,
    "lng": -5.9301
  },
  "BT9 5EW": { ... },
  "BT14 6NR": { ... },
  "BT4 3LJ": { ... },
  "BT12 6AH": { ... }
}

## Guided Q&A Logic
Do NOT use an LLM. Pre-write 4 questions per role. 
Each answer is computed by a simple function reading mock data fields.
Example for business_owner:
- "Is foot traffic high here?" → check footfall_index > 60
- "Are there many competitors?" → check competitor count
- "Can customers afford my service?" → check income_bracket
- "Is this area growing?" → check planning_applications count

## Styling Rules
- Use Tailwind CSS utility classes only, no custom CSS files
- shadcn/ui components for all UI elements (Card, Badge, Button, Input)
- Color coding: green = good/safe, amber = moderate, red = poor/risk
- Mobile responsive — works on phone and desktop
- Each role dashboard has a distinct accent colour:
  Resident = blue, Business = green, Council = purple

## What NOT to Build
- No user registration or real auth (mock login only)
- No real map data (use static Leaflet map centred on Belfast)  
- No database (JSON files only for now)
- No LLM or AI API calls
- No payment system

## Advanced Features (v2)

### 1. Side-by-Side Postcode Comparison (`/dashboard/compare`)
Select 2–3 postcodes + any role → fetches all in parallel via `Promise.all` → renders
score rings, factor cards, winner banner, and a shared Leaflet heatmap.

### 2. Council City Heatmap
Council dashboard tab "City Overview" → calls `GET /api/leaderboard?role=council` →
renders all 5 postcodes as `CircleMarker` on one map. Larger/redder = more underserved.

### 3. What-If Scenario Sliders
Business: adjust competitor count, footfall index, transport stops → score updates live.
Resident: adjust bus reliability and deprivation index → score updates live.
Scoring computed client-side via `frontend/lib/scoring.ts` (mirrors Python logic exactly).
No API call needed — instant feedback.

### 4. Print-Ready Report Card (`/dashboard/report`)
Accepts `?postcode=BT1+1AA&role=resident` URL params. Fetches data on mount.
Renders clean A4-style layout with score ring, factors table, insights, Q&A, methodology.
"Print / Save PDF" button calls `window.print()`. Print CSS hides toolbar.

### 5. City Leaderboard (`/dashboard/leaderboard`)
Calls `GET /api/leaderboard?role=X&business_type=Y`. Returns all 5 areas ranked by score.
Shows podium (top 3), full ranked table with score bars, heatmap, and report links.

### Planning Register Integration (`GET /api/planning/{postcode}`)
`backend/services/planning.py` first tries to scrape the live NI Planning Register
(requests + BeautifulSoup). Falls back gracefully to mock data if unreachable.
Requires: `pip install requests beautifulsoup4`

## New API Endpoints
- `GET /api/leaderboard?role=resident|business_owner|council&business_type=salon|cafe|gym`
- `GET /api/planning/{postcode}` — live scrape with mock fallback

## New Frontend Files
- `frontend/lib/scoring.ts` — TypeScript scoring mirror for client-side what-if
- `frontend/components/WhatIfSliders.tsx` — BusinessWhatIf + ResidentWhatIf components
- `frontend/components/MapViewHeatmap.tsx` — dynamic import wrapper
- `frontend/components/MapViewHeatmapClient.tsx` — CircleMarker heatmap (Leaflet)
- `frontend/app/dashboard/compare/page.tsx`
- `frontend/app/dashboard/leaderboard/page.tsx`
- `frontend/app/dashboard/report/page.tsx`

## How to Run
Frontend: cd frontend && npm install && npm run dev (port 3000)
Backend:  cd backend && pip install -r requirements.txt && uvicorn main:app --reload (port 8000)

---

## V2 Features (Built — Sprint 2)

### Feature 1: Belfast 2036 Forecast
- backend/services/forecast.py — forecast_2036() function
- GET /api/forecast/{postcode}
- frontend/components/Forecast2036Card.tsx
- Visible on: all 3 role dashboards
- Logic: linear projection using planning_count and
  deprivation_index over 10 years
- Animated CSS pulse on the 2036 score ring

### Feature 2: Postcode Comparison
- POST /api/compare — accepts up to 3 postcodes + role
- frontend/app/dashboard/compare/page.tsx
- Returns ranked array sorted by score
- UI: side-by-side score rings + winner banner + shared map

### Feature 3: Talent Retention Score
- backend/services/talent.py — calculate_talent_score()
- GET /api/talent/{postcode}
- frontend/components/TalentScoreCard.tsx
- Visible on: resident dashboard (Liveability section)
- Factors: broadband_speed_mbps, coworking_spaces,
  hospitality_venues, affordable_housing_index, graduate_employers
- New fields added to all 5 postcodes in postcodes.json

### Feature 4: Community Signals Feed
- backend/mock_data/signals.json — 4 signals per postcode (20 total)
- GET /api/signals/{postcode}
- frontend/components/SignalsFeed.tsx
- Visible on: all 3 role dashboards
- Green left border = positive impact, red = concern
- Sorted by date descending

### Feature 5: Investment Priority Map
- GET /api/investment-map — scores all 5 postcodes
- frontend/components/InvestmentMap.tsx (dynamic import, Leaflet)
- frontend/components/InvestmentMapClient.tsx (CircleMarker map)
- Visible on: council dashboard (first tab "City Investment Map")
- CircleMarkers sized by priority/5, coloured red/orange/amber/green
- Ranked list below map with recommended actions + 2036 impact
- Priority formula: (deprivation*10) + density_score - (services*5)

## New API Endpoints (V2)
- GET  /api/forecast/{postcode}
- POST /api/compare
- GET  /api/talent/{postcode}
- GET  /api/signals/{postcode}
- GET  /api/investment-map

## New Files (V2)
Backend:
- backend/services/forecast.py
- backend/services/talent.py
- backend/mock_data/signals.json
- 5 new fields in backend/mock_data/postcodes.json
  (broadband_speed_mbps, coworking_spaces, hospitality_venues,
   affordable_housing_index, graduate_employers)

Frontend:
- frontend/components/Forecast2036Card.tsx
- frontend/components/TalentScoreCard.tsx
- frontend/components/SignalsFeed.tsx
- frontend/components/InvestmentMap.tsx
- frontend/components/InvestmentMapClient.tsx

Modified:
- backend/routers/insights.py (5 new endpoints appended)
- backend/main.py (endpoint list updated)
- frontend/lib/api.ts (5 new fetch helpers)
- frontend/types/index.ts (all new response types)
- frontend/app/dashboard/resident/page.tsx
- frontend/app/dashboard/business/page.tsx
- frontend/app/dashboard/council/page.tsx
- frontend/app/page.tsx (Advanced Tools expanded to 6 cards)

---

## V3 Features (Built — Sprint 3)

### Landing Page Overhaul
- Cinematic dark hero with animated title
- Expanding role selector panels (flex animation)
- Stage-based flow: Hero → Role Select → Postcode Input
- Business Owner gets business type pill selector
- Session stored in localStorage key "ob_session"
- File: frontend/app/page.tsx (full rewrite)

### Dashboard Animated Reveal
- Staggered card entrance triggered when data loads
- Custom hook: frontend/hooks/useStaggeredReveal.ts
- Each card: translateY(30px)→0 + opacity 0→1, 100ms stagger
- All 3 dashboard pages updated with ref={stagger(n)} on every card

### Top Navigation Bar
- Fixed top nav (z-50) on all 3 dashboard pages
- "Open Belfast" logo with current postcode badge
- Advanced Tools dropdown with 6 options
- Scroll-to for in-page tools (forecast, signals, investment)
- Navigate for separate-page tools (compare, leaderboard, report)
- File: frontend/components/TopNav.tsx

### Floating Chatbot
- Fixed bottom-right on all dashboard pages
- Slide-up panel (360×520px), transforms origin-bottom-right
- Typing indicator (3 animated dots, staggered animationDelay)
- Notification dot on first load; clears on open
- Bounce animation every 4s while closed
- File: frontend/components/ChatBot.tsx

### Chatbot Brain (No LLM)
- Pure pattern matching on dashboardData prop
- 14 intent categories with data-driven responses
- Returns { message, action, suggestions[] }
- Actions: scroll | navigate | highlight | open_tool
- File: frontend/lib/chatbot.ts

### Chatbot Dashboard Control
- onAction callback wires chatbot to each dashboard
- scroll/highlight: scrollIntoView + yellow box-shadow ring (2s)
- Background radial-gradient overlay: fade IN 300ms → fade OUT 500ms after 1.5s
- All dashboard sections have id="section-xxx" attributes:
  section-input, section-score, section-factors, section-breakdown,
  section-qa, section-whatif, section-forecast, section-liveability,
  section-signals, section-map, section-investment

### New Files (V3)
- frontend/hooks/useStaggeredReveal.ts
- frontend/components/TopNav.tsx
- frontend/components/ChatBot.tsx
- frontend/lib/chatbot.ts

### Modified Files (V3)
- frontend/app/page.tsx (full rewrite — now "use client")
- frontend/app/dashboard/resident/page.tsx
- frontend/app/dashboard/business/page.tsx
- frontend/app/dashboard/council/page.tsx
