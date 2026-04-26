"use client";

import dynamic from "next/dynamic";
import type { HeatmapPoint } from "./MapViewHeatmapClient";

const MapViewHeatmapClient = dynamic(() => import("./MapViewHeatmapClient"), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
      <p className="text-gray-400 text-sm">Loading map…</p>
    </div>
  ),
});

interface MapViewHeatmapProps {
  points: HeatmapPoint[];
  center?: [number, number];
  zoom?: number;
}

export default function MapViewHeatmap(props: MapViewHeatmapProps) {
  return <MapViewHeatmapClient {...props} />;
}

export type { HeatmapPoint };
