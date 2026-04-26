"use client";

import dynamic from "next/dynamic";

const MapViewClient = dynamic(() => import("./MapViewClient"), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
      <p className="text-gray-400 text-sm">Loading map…</p>
    </div>
  ),
});

interface MapViewProps {
  lat: number;
  lng: number;
  postcode: string;
  area: string;
  color?: string;
}

export default function MapView(props: MapViewProps) {
  return <MapViewClient {...props} />;
}
