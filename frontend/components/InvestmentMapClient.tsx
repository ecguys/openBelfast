"use client";

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface InvestmentPoint {
  postcode: string;
  area: string;
  investment_priority: number;
  label: string;
  color: string;
  lat: number;
  lng: number;
  recommended_action: string;
  estimated_2036_impact: string;
}

interface InvestmentMapClientProps {
  points: InvestmentPoint[];
}

const COLOR_MAP: Record<string, string> = {
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  green: "#22c55e",
};

export default function InvestmentMapClient({ points }: InvestmentMapClientProps) {
  return (
    <MapContainer
      center={[54.5973, -5.9301]}
      zoom={12}
      scrollWheelZoom={false}
      style={{ height: "380px", width: "100%", borderRadius: "12px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => {
        const fill = COLOR_MAP[p.color] ?? "#9ca3af";
        const radius = Math.max(10, p.investment_priority / 5);
        return (
          <CircleMarker
            key={p.postcode}
            center={[p.lat, p.lng]}
            radius={radius}
            fillColor={fill}
            color="white"
            weight={2.5}
            opacity={1}
            fillOpacity={0.82}
          >
            <Popup>
              <div className="text-xs leading-relaxed min-w-[180px]">
                <p className="font-mono font-bold text-sm mb-0.5">{p.postcode}</p>
                <p className="text-gray-600 mb-1">{p.area}</p>
                <p className="font-bold" style={{ color: fill }}>
                  Priority: {p.investment_priority}/100
                </p>
                <p className="text-gray-500 mb-1" style={{ color: fill }}>
                  {p.label}
                </p>
                <p className="text-gray-700 font-medium text-xs leading-snug mb-1">
                  📋 {p.recommended_action}
                </p>
                <p className="text-gray-400 text-xs">🔮 {p.estimated_2036_impact}</p>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
