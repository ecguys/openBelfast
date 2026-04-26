"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapViewClientProps {
  lat: number;
  lng: number;
  postcode: string;
  area: string;
  color?: string;
}

export default function MapViewClient({
  lat,
  lng,
  postcode,
  area,
  color = "#3b82f6",
}: MapViewClientProps) {
  const icon = L.divIcon({
    html: `<div style="
      width: 18px;
      height: 18px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    className: "",
  });

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      scrollWheelZoom={false}
      style={{ height: "280px", width: "100%", borderRadius: "12px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={icon}>
        <Popup>
          <strong className="font-mono">{postcode}</strong>
          <br />
          {area}
        </Popup>
      </Marker>
    </MapContainer>
  );
}
