// Converts an Open-Meteo numeric weather code into a readable description.
function describeWeather(code) {
  const map = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Fog",
    51: "Drizzle",
    53: "Drizzle",
    55: "Drizzle",
    61: "Rain",
    63: "Rain",
    65: "Rain",
    71: "Snow",
    73: "Snow",
    75: "Snow",
    80: "Rain showers",
    81: "Rain showers",
    82: "Rain showers",
    95: "Thunderstorm",
  };

  if (code == null) return "Unavailable";
  return map[code] || "Unknown conditions";
}

// Returns a severity class name used to color-code the magnitude badge.
function severityClass(magnitude) {
  if (magnitude == null) return "sev-unknown";
  if (magnitude < 3) return "sev-low";
  if (magnitude < 5) return "sev-moderate";
  if (magnitude < 6) return "sev-strong";
  return "sev-major";
}

export default function EarthquakeCard({ earthquake }) {
  const {
    magnitude,
    place,
    latitude,
    longitude,
    depth_km,
    occurred_at,
    usgs_url,
    weather_temperature,
    weather_wind_speed,
    weather_code,
  } = earthquake;

  const dateLabel = occurred_at
    ? new Date(occurred_at).toLocaleString([], {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Unknown time";

  const hasWeather = weather_temperature != null;

  return (
    <article className="eq-card">
      <div className="eq-card-top">
        <span className={`magnitude-badge ${severityClass(magnitude)}`}>
          🔴 {magnitude != null ? magnitude.toFixed(1) : "—"}
        </span>
        <span className="eq-place">{place || "Unknown location"}</span>
      </div>

      <div className="eq-card-details">
        <div className="eq-detail">
          <span className="eq-detail-label">🌍 Depth</span>
          <span className="eq-detail-value">
            {depth_km != null ? `${depth_km.toFixed(1)} km` : "—"}
          </span>
        </div>

        <div className="eq-detail">
          <span className="eq-detail-label">📍 Coordinates</span>
          <span className="eq-detail-value">
            {latitude != null && longitude != null
              ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
              : "—"}
          </span>
        </div>
      </div>

      <div className="eq-weather">
        <div className="eq-weather-title">🌤 CURRENT WEATHER</div>
        {hasWeather ? (
          <div className="eq-weather-row">
            <span>🌡 {weather_temperature}°C</span>
            <span>💨 {weather_wind_speed} km/h</span>
            <span>{describeWeather(weather_code)}</span>
          </div>
        ) : (
          <div className="eq-weather-row eq-weather-unavailable">
            Weather data unavailable
          </div>
        )}
      </div>

      <div className="eq-card-footer">
        <span className="eq-time">🕐 {dateLabel}</span>
        {usgs_url && (
          <a
            className="usgs-link"
            href={usgs_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on USGS →
          </a>
        )}
      </div>
    </article>
  );
}
