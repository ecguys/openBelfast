"use client";

import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface HeatmapPoint {
  lat: number;
  lng: number;
  postcode: string;
  area: string;
  score: number;
  label: string;
  role: "resident" | "business_owner" | "council";
  rank?: number;
}

interface MapViewHeatmapClientProps {
  points: HeatmapPoint[];
  center?: [number, number];
  zoom?: number;
}

function pointColor(score: number, role: string): string {
  if (role === "council") {
    // Higher gap score = more urgent = red
    if (score >= 70) return "#ef4444";
    if (score >= 50) return "#f97316";
    if (score >= 30) return "#f59e0b";
    return "#22c55e";
  }
  // Higher score = better = green
  if (score >= 75) return "#22c55e";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function pointRadius(score: number, role: string): number {
  if (role === "council") {
    // Larger circle = more urgent
    return 10 + Math.round(score / 12);
  }
  // Larger circle = worse (draws attention to problems)
  return 10 + Math.round((100 - score) / 12);
}

export default function MapViewHeatmapClient({
  points,
  center = [54.5973, -5.9301],
  zoom = 12,
}: MapViewHeatmapClientProps) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={false}
      style={{ height: "400px", width: "100%", borderRadius: "12px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => (
        <CircleMarker
          key={p.postcode}
          center={[p.lat, p.lng]}
          radius={pointRadius(p.score, p.role)}
          fillColor={pointColor(p.score, p.role)}
          color="white"
          weight={2.5}
          opacity={1}
          fillOpacity={0.82}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            <div className="text-xs leading-snug">
              {p.rank !== undefined && (
                <span className="font-bold">#{p.rank} </span>
              )}
              <span className="font-mono font-bold">{p.postcode}</span>
              {" — "}
              {p.area}
              <br />
              Score:{" "}
              <span className="font-bold">
                {p.score}
              </span>{" "}
              ({p.label})
            </div>
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
