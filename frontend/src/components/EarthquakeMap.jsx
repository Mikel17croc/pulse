import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";

// Picks a marker color based on magnitude severity, matching the
// color-coding used on the earthquake cards.
function markerColor(magnitude) {
  if (magnitude == null) return "#9ca3af";
  if (magnitude < 3) return "#22c55e";
  if (magnitude < 5) return "#eab308";
  if (magnitude < 6) return "#f97316";
  return "#ef4444";
}

export default function EarthquakeMap({ earthquakes }) {
  const validPoints = earthquakes.filter(
    (eq) => eq.latitude != null && eq.longitude != null
  );

  if (validPoints.length === 0) {
    return null;
  }

  return (
    <section className="map-section">
      <h2 className="section-title">🗺️ Earthquake Map</h2>
      <div className="map-container">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          scrollWheelZoom={true}
          style={{ height: "480px", width: "100%", borderRadius: "16px" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {validPoints.map((eq) => (
            <CircleMarker
              key={eq.id}
              center={[eq.latitude, eq.longitude]}
              radius={Math.max(4, (eq.magnitude || 1) * 3)}
              pathOptions={{
                color: markerColor(eq.magnitude),
                fillColor: markerColor(eq.magnitude),
                fillOpacity: 0.7,
              }}
            >
              <Popup>
                <strong>Magnitude {eq.magnitude != null ? eq.magnitude.toFixed(1) : "—"}</strong>
                <br />
                {eq.place || "Unknown location"}
                <br />
                {eq.weather_temperature != null
                  ? `🌡 ${eq.weather_temperature}°C`
                  : "Weather unavailable"}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
