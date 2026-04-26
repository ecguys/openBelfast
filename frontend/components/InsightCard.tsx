type ColorVariant = "blue" | "green" | "purple" | "amber" | "red" | "gray";

interface InsightCardProps {
  title: string;
  value: string | number;
  description?: string;
  color?: ColorVariant;
  icon?: string;
}

const STYLES: Record<ColorVariant, string> = {
  blue: "bg-blue-50 border-blue-200 text-blue-800",
  green: "bg-green-50 border-green-200 text-green-800",
  purple: "bg-purple-50 border-purple-200 text-purple-800",
  amber: "bg-amber-50 border-amber-200 text-amber-800",
  red: "bg-red-50 border-red-200 text-red-800",
  gray: "bg-gray-50 border-gray-200 text-gray-800",
};

const LABEL_STYLES: Record<ColorVariant, string> = {
  blue: "text-blue-600",
  green: "text-green-600",
  purple: "text-purple-600",
  amber: "text-amber-600",
  red: "text-red-600",
  gray: "text-gray-600",
};

export default function InsightCard({
  title,
  value,
  description,
  color = "blue",
  icon,
}: InsightCardProps) {
  return (
    <div className={`p-4 rounded-xl border ${STYLES[color]}`}>
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon && <span className="text-base leading-none">{icon}</span>}
        <p className={`text-xs font-semibold uppercase tracking-wide ${LABEL_STYLES[color]} opacity-75`}>
          {title}
        </p>
      </div>
      <p className="text-lg font-bold leading-tight capitalize">{value}</p>
      {description && (
        <p className="text-xs mt-1 opacity-60 leading-snug">{description}</p>
      )}
    </div>
  );
}
