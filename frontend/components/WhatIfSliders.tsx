"use client";

import { useState } from "react";
import ViabilityScore from "./ViabilityScore";
import { computeBusinessViability, computeResidentSafety } from "@/lib/scoring";
import { BusinessInsightResponse, ResidentInsightResponse } from "@/types";

// ─── shared slider primitive ──────────────────────────────────────────────────

interface SliderFieldProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  inverse?: boolean; // lower value = better outcome
  accentColor: string;
}

function SliderField({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  format,
  inverse = false,
  accentColor,
}: SliderFieldProps) {
  const pct = ((value - min) / (max - min)) * 100;
  const goodness = inverse ? 100 - pct : pct;
  const track =
    goodness > 66 ? "#22c55e" : goodness > 33 ? "#f59e0b" : "#ef4444";

  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <label className="text-sm font-semibold text-gray-700">{label}</label>
        <span className="text-sm font-bold" style={{ color: track }}>
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer outline-none"
        style={{
          background: `linear-gradient(to right, ${track} ${pct}%, #e5e7eb ${pct}%)`,
          accentColor,
        }}
      />
      <p className="text-xs text-gray-400 mt-1">{hint}</p>
    </div>
  );
}

// ─── score delta badge ────────────────────────────────────────────────────────

function DeltaBadge({ diff }: { diff: number }) {
  if (diff === 0)
    return (
      <div className="flex flex-col items-center">
        <span className="text-3xl font-black text-gray-300">=</span>
        <span className="text-xs text-gray-400 mt-1">no change</span>
      </div>
    );
  return (
    <div className="flex flex-col items-center">
      <span
        className={`text-3xl font-black ${diff > 0 ? "text-green-500" : "text-red-500"}`}
      >
        {diff > 0 ? `+${diff}` : diff}
      </span>
      <span className={`text-xs mt-1 ${diff > 0 ? "text-green-400" : "text-red-400"}`}>
        {diff > 0 ? "improvement" : "decrease"}
      </span>
    </div>
  );
}

// ─── Business What-If ─────────────────────────────────────────────────────────

interface BusinessWhatIfProps {
  data: BusinessInsightResponse;
}

export function BusinessWhatIf({ data }: BusinessWhatIfProps) {
  const [competitors, setCompetitors] = useState(data.factors.competitor_count);
  const [footfall, setFootfall] = useState(data.factors.footfall_index);
  const [transport, setTransport] = useState(data.factors.transport_stops);

  const base = { score: data.viability_score, label: data.label };
  const scenario = computeBusinessViability(
    competitors,
    footfall,
    data.factors.income_bracket,
    transport
  );
  const diff = scenario.score - base.score;

  return (
    <div>
      <p className="text-xs text-gray-500 mb-5">
        Drag the sliders to model how changing local conditions would affect the
        viability score.
      </p>

      {/* Score comparison */}
      <div className="flex items-center justify-around mb-6">
        <div className="text-center">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Current
          </p>
          <ViabilityScore
            score={base.score}
            label={base.label}
            title=""
            accentColor="#9ca3af"
          />
        </div>
        <DeltaBadge diff={diff} />
        <div className="text-center">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Scenario
          </p>
          <ViabilityScore
            score={scenario.score}
            label={scenario.label}
            title=""
            accentColor="#16a34a"
          />
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-5">
        <SliderField
          label="Competitor Count"
          hint="Fewer competitors → higher viability"
          value={competitors}
          min={0}
          max={8}
          step={1}
          onChange={setCompetitors}
          format={(v) => `${v} competitor${v !== 1 ? "s" : ""}`}
          inverse
          accentColor="#16a34a"
        />
        <SliderField
          label="Footfall Index"
          hint="Higher foot traffic → higher viability"
          value={footfall}
          min={10}
          max={100}
          step={5}
          onChange={setFootfall}
          format={(v) => `${v} / 100`}
          accentColor="#16a34a"
        />
        <SliderField
          label="Transport Stops Nearby"
          hint="More stops → higher viability"
          value={transport}
          min={0}
          max={10}
          step={1}
          onChange={setTransport}
          format={(v) => `${v} stop${v !== 1 ? "s" : ""}`}
          accentColor="#16a34a"
        />
      </div>

      <button
        onClick={() => {
          setCompetitors(data.factors.competitor_count);
          setFootfall(data.factors.footfall_index);
          setTransport(data.factors.transport_stops);
        }}
        className="mt-4 text-xs text-gray-400 hover:text-gray-600 underline transition-colors"
      >
        Reset to current values
      </button>
    </div>
  );
}

// ─── Resident What-If ─────────────────────────────────────────────────────────

interface ResidentWhatIfProps {
  data: ResidentInsightResponse;
}

export function ResidentWhatIf({ data }: ResidentWhatIfProps) {
  const [busReliability, setBusReliability] = useState(
    data.factors.bus_reliability_pct
  );
  const [deprivation, setDeprivation] = useState(data.factors.deprivation_index);

  const base = { score: data.safety_score, label: data.label };
  const scenario = computeResidentSafety(
    data.factors.crime_rate,
    data.factors.nhs_distance_km,
    busReliability,
    deprivation
  );
  const diff = scenario.score - base.score;

  return (
    <div>
      <p className="text-xs text-gray-500 mb-5">
        Simulate the effect of policy improvements on the area's safety score.
      </p>

      {/* Score comparison */}
      <div className="flex items-center justify-around mb-6">
        <div className="text-center">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Current
          </p>
          <ViabilityScore
            score={base.score}
            label={base.label}
            title=""
            accentColor="#9ca3af"
          />
        </div>
        <DeltaBadge diff={diff} />
        <div className="text-center">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Scenario
          </p>
          <ViabilityScore
            score={scenario.score}
            label={scenario.label}
            title=""
            accentColor="#3b82f6"
          />
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-5">
        <SliderField
          label="Bus Reliability"
          hint="What if better routes reduced delays?"
          value={busReliability}
          min={50}
          max={100}
          step={5}
          onChange={setBusReliability}
          format={(v) => `${v}%`}
          accentColor="#3b82f6"
        />
        <SliderField
          label="Deprivation Index"
          hint="What if investment reduced deprivation? (lower = better)"
          value={deprivation}
          min={1}
          max={10}
          step={1}
          onChange={setDeprivation}
          format={(v) => `${v} / 10`}
          inverse
          accentColor="#3b82f6"
        />
      </div>

      <button
        onClick={() => {
          setBusReliability(data.factors.bus_reliability_pct);
          setDeprivation(data.factors.deprivation_index);
        }}
        className="mt-4 text-xs text-gray-400 hover:text-gray-600 underline transition-colors"
      >
        Reset to current values
      </button>
    </div>
  );
}
