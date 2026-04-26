"use client";

interface ViabilityScoreProps {
  score: number;
  label: string;
  title?: string;
  accentColor?: string;
}

function scoreColor(score: number, accent?: string): string {
  if (accent) return accent;
  if (score >= 75) return "#22c55e";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

export default function ViabilityScore({
  score,
  label,
  title = "Score",
  accentColor,
}: ViabilityScoreProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(score, 100) / 100);
  const color = scoreColor(score, accentColor);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        width="148"
        height="148"
        viewBox="0 0 120 120"
        aria-label={`${title}: ${score} — ${label}`}
      >
        {/* Background track */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="10"
        />
        {/* Progress arc */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dashoffset 1.2s ease-in-out" }}
        />
        {/* Score number */}
        <text
          x="60"
          y="53"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="28"
          fontWeight="bold"
          fill={color}
        >
          {score}
        </text>
        {/* Label */}
        <text
          x="60"
          y="74"
          textAnchor="middle"
          fontSize="10"
          fill="#6b7280"
          fontWeight="500"
        >
          {label}
        </text>
      </svg>
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
    </div>
  );
}
