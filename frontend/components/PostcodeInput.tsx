"use client";

import { useState } from "react";
import { BusinessType, Role } from "@/types";

const VALID_POSTCODES = ["BT1 1AA", "BT9 5EW", "BT14 6NR", "BT4 3LJ", "BT12 6AH"];

const BUSINESS_TYPES: { value: BusinessType; label: string }[] = [
  { value: "salon", label: "Hair Salon" },
  { value: "cafe", label: "Café / Coffee Shop" },
  { value: "gym", label: "Gym / Fitness Studio" },
];

const RING_FOCUS: Record<Role, string> = {
  resident: "focus:ring-blue-500 focus:border-blue-400",
  business_owner: "focus:ring-green-500 focus:border-green-400",
  council: "focus:ring-purple-500 focus:border-purple-400",
};

const SUBMIT_STYLES: Record<Role, string> = {
  resident: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
  business_owner: "bg-green-600 hover:bg-green-700 focus:ring-green-500",
  council: "bg-purple-600 hover:bg-purple-700 focus:ring-purple-500",
};

interface PostcodeInputProps {
  role: Role;
  onSubmit: (postcode: string, businessType?: BusinessType) => void;
  loading?: boolean;
}

export default function PostcodeInput({ role, onSubmit, loading }: PostcodeInputProps) {
  const [postcode, setPostcode] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("salon");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = postcode.toUpperCase().trim();
    if (!VALID_POSTCODES.includes(formatted)) {
      setError(`Please use a valid demo postcode: ${VALID_POSTCODES.join(", ")}`);
      return;
    }
    setError("");
    onSubmit(formatted, role === "business_owner" ? businessType : undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          Belfast Postcode
        </label>
        <input
          type="text"
          value={postcode}
          onChange={(e) => {
            setPostcode(e.target.value.toUpperCase());
            setError("");
          }}
          placeholder="e.g. BT1 1AA"
          maxLength={8}
          className={`w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 transition-colors ${RING_FOCUS[role]}`}
        />
        {error ? (
          <p className="text-red-500 text-xs mt-1.5 leading-snug">{error}</p>
        ) : (
          <p className="text-gray-400 text-xs mt-1.5">
            Demo postcodes: BT1 1AA · BT9 5EW · BT14 6NR · BT4 3LJ · BT12 6AH
          </p>
        )}
      </div>

      {role === "business_owner" && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Business Type
          </label>
          <select
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value as BusinessType)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-400 transition-colors bg-white"
          >
            {BUSINESS_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !postcode.trim()}
        className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${SUBMIT_STYLES[role]}`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Analysing…
          </span>
        ) : (
          "Get Insights"
        )}
      </button>
    </form>
  );
}
