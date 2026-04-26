"use client";

import { useState } from "react";
import { GuidedQAItem } from "@/types";

type AccentColor = "blue" | "green" | "purple";

interface GuidedQAProps {
  items: GuidedQAItem[];
  accentColor?: AccentColor;
}

const BUTTON_STYLES: Record<AccentColor, string> = {
  blue: "bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200",
  green: "bg-green-50 hover:bg-green-100 text-green-800 border-green-200",
  purple: "bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200",
};

const BORDER_STYLES: Record<AccentColor, string> = {
  blue: "border-blue-200",
  green: "border-green-200",
  purple: "border-purple-200",
};

export default function GuidedQA({ items, accentColor = "blue" }: GuidedQAProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div
          key={i}
          className={`rounded-xl border overflow-hidden ${BORDER_STYLES[accentColor]}`}
        >
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className={`w-full text-left px-4 py-3 flex justify-between items-center transition-colors ${BUTTON_STYLES[accentColor]}`}
          >
            <span className="font-semibold text-sm pr-4">{item.question}</span>
            <span className="text-xl leading-none font-light flex-shrink-0">
              {openIndex === i ? "−" : "+"}
            </span>
          </button>
          {openIndex === i && (
            <div className="px-4 py-3 bg-white text-sm text-gray-600 leading-relaxed border-t border-gray-100">
              {item.answer}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
