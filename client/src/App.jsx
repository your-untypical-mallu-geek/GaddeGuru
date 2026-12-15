import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Crosshair, MapPin, RefreshCw } from "lucide-react";
import PotholeMap from "./components/PotholeMap.jsx";

// Replace with your live Render backend URL before deploying
const API_URL = "https://gaddeguru-server.onrender.com";

export default function App() {
  const [potholes, setPotholes] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [coords, setCoords] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingPins, setLoadingPins] = useState(false);

  const loadPotholes = useCallback(async () => {
    setLoadingPins(true);
    try {
      const res = await fetch(`${API_URL}/api/potholes`);
      if (!res.ok) return;
      const data = await res.json();
      setPotholes(Array.isArray(data) ? data : []);
    } catch {
      // Backend not reachable yet
    } finally {
      setLoadingPins(false);
    }
  }, []);

  useEffect(() => {
    loadPotholes();
  }, [loadPotholes]);

  function handleUseGPS() {
    if (!navigator.geolocation) {
      setStatusMsg("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatusMsg("Location locked from GPS.");
      },
      () => {
        setStatusMsg("Could not fetch GPS location. Click the map instead.");
      }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!coords) {
      setStatusMsg("Click the map or tap Use GPS to pick a spot first.");
      return;
    }
    if (!title.trim()) {
      setStatusMsg("Please enter a short title for the pothole.");
      return;
    }

    setSubmitting(true);
    setStatusMsg("");

    try {
      const res = await fetch(`${API_URL}/api/potholes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          severity,
          lat: coords.lat,
          lng: coords.lng,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "Failed to submit report.");
      } else {
        setStatusMsg(data.message || "Pothole report submitted.");
        setTitle("");
        setDescription("");
        await loadPotholes();
      }
    } catch {
      setStatusMsg("Network error reaching backend API.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#09090b",
        color: "#f4f4f5",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            borderBottom: "1px solid #27272a",
            paddingBottom: "16px",
            marginBottom: "24px",
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "24px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertTriangle size={24} color="#f59e0b" />
              GaddeGuru
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#a1a1aa" }}>
              Click anywhere on the map to pin a pothole. Reports within 30m
              automatically upvote existing pins.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={loadPotholes}
              disabled={loadingPins}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                borderRadius: "999px",
                backgroundColor: "#18181b",
                border: "1px solid #27272a",
                color: "#e4e4e7",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              <RefreshCw size={14} />
              {loadingPins ? "Syncing..." : "Refresh"}
            </button>
            <span
              style={{
                padding: "7px 14px",
                borderRadius: "999px",
                backgroundColor: "#18181b",
                border: "1px solid #27272a",
                color: "#d4d4d8",
                fontSize: "12px",
                fontWeight: 500,
              }}
            >
              {potholes.length} Active Reports
            </span>
          </div>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          <div style={{ gridColumn: "span 2" }}>
            <PotholeMap
              potholes={potholes}
              selectedCoords={coords}
              onSelectCoords={setCoords}
            />
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              backgroundColor: "#18181b",
              border: "1px solid #27272a",
              borderRadius: "12px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "18px" }}>Report a Pothole</h2>

            <label style={{ fontSize: "12px", color: "#a1a1aa" }}>
              Title
              <input
                type="text"
                placeholder="e.g., Deep crater near bus stop"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "6px",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  backgroundColor: "#09090b",
                  border: "1px solid #27272a",
                  color: "#f4f4f5",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </label>

            <label style={{ fontSize: "12px", color: "#a1a1aa" }}>
              Severity
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "6px",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  backgroundColor: "#09090b",
                  border: "1px solid #27272a",
                  color: "#f4f4f5",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label style={{ fontSize: "12px", color: "#a1a1aa" }}>
              Notes (optional)
              <textarea
                rows={3}
                placeholder="Traffic impact, water logging, lane..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "6px",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  backgroundColor: "#09090b",
                  border: "1px solid #27272a",
                  color: "#f4f4f5",
                  fontSize: "14px",
                  boxSizing: "border-box",
                  resize: "vertical",
                }}
              />
            </label>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <button
                type="button"
                onClick={handleUseGPS}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  backgroundColor: "#27272a",
                  border: "none",
                  color: "#f4f4f5",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <Crosshair size={14} />
                Use GPS
              </button>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "12px",
                  color: "#a1a1aa",
                }}
              >
                <MapPin size={14} color="#f59e0b" />
                {coords
                  ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                  : "No pin selected"}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                backgroundColor: "#f59e0b",
                border: "none",
                color: "#09090b",
                fontWeight: 600,
                fontSize: "14px",
                cursor: "pointer",
                opacity: submitting ? 0.6 : 1,
              }}
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>

            {statusMsg && (
              <p
                style={{
                  margin: 0,
                  padding: "10px",
                  borderRadius: "8px",
                  backgroundColor: "#09090b",
                  border: "1px solid #27272a",
                  color: "#fcd34d",
                  fontSize: "12px",
                }}
              >
                {statusMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}