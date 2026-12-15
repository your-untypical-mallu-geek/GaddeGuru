import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function PotholeMap({ potholes, selectedCoords, onSelectCoords }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const draftMarkerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([12.9716, 77.5946], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    map.on("click", (e) => {
      onSelectCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onSelectCoords]);

  useEffect(() => {
    const layerGroup = markersLayerRef.current;
    if (!layerGroup) return;

    layerGroup.clearLayers();

    const colorMap = {
      low: "#eab308",
      medium: "#f97316",
      high: "#ef4444",
    };

    potholes.forEach((p) => {
      const coords = p?.location?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) return;
      const [lng, lat] = coords;

      const circle = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: colorMap[p.severity] || "#f97316",
        color: "#111827",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      });

      const safeTitle = String(p.title || "Pothole");
      const safeSeverity = String(p.severity || "medium").toUpperCase();
      const safeUpvotes = Number(p.upvotes || 0);
      const safeDescription = String(p.description || "");

      circle.bindPopup(
        `<div style="color:#111;font-family:sans-serif;line-height:1.4;">
          <strong>${safeTitle}</strong><br/>
          Severity: <b>${safeSeverity}</b><br/>
          Upvotes: <b>${safeUpvotes}</b><br/>
          ${safeDescription}
        </div>`
      );

      circle.addTo(layerGroup);
    });
  }, [potholes]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (draftMarkerRef.current) {
      draftMarkerRef.current.remove();
      draftMarkerRef.current = null;
    }

    if (selectedCoords) {
      draftMarkerRef.current = L.circleMarker(
        [selectedCoords.lat, selectedCoords.lng],
        {
          radius: 8,
          fillColor: "#3b82f6",
          color: "#ffffff",
          weight: 2,
          fillOpacity: 0.95,
        }
      ).addTo(map);
    }
  }, [selectedCoords]);

  return (
    <div
      ref={mapContainerRef}
      style={{
        height: "480px",
        width: "100%",
        borderRadius: "12px",
        border: "1px solid #27272a",
        overflow: "hidden",
      }}
    />
  );
}