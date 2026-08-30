import { useEffect, useState, useCallback, useMemo } from "react";
import { supabase } from "./lib/supabase.js";
import Header from "./components/Header.jsx";
import Stats from "./components/Stats.jsx";
import FilterBar from "./components/FilterBar.jsx";
import EarthquakeList from "./components/EarthquakeList.jsx";
import EarthquakeMap from "./components/EarthquakeMap.jsx";

const AUTO_REFRESH_MS = 60000; // 60 seconds

export default function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [minMagnitude, setMinMagnitude] = useState(0);
  const [sortOption, setSortOption] = useState("mag_desc");

  // Fetch the current earthquake data from Supabase.
  // Note: the frontend NEVER talks to USGS or Open-Meteo directly.
  // It only reads data that the backend fetch script already saved.
  const loadData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    }
    setError(null);

    try {
      const { data, error: supabaseError } = await supabase
        .from("earthquakes")
        .select("*")
        .order("occurred_at", { ascending: false });

      if (supabaseError) {
        throw supabaseError;
      }

      setEarthquakes(data || []);
    } catch (err) {
      console.error("Failed to load earthquake data:", err.message);
      setError(
        "Unable to load live data. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-refresh every 60 seconds (re-queries Supabase only)
  useEffect(() => {
    const interval = setInterval(() => {
      loadData();
    }, AUTO_REFRESH_MS);

    return () => clearInterval(interval);
  }, [loadData]);

  // Apply magnitude filter + sorting to the data currently in state
  const visibleEarthquakes = useMemo(() => {
    let result = earthquakes.filter(
      (eq) => (eq.magnitude || 0) >= minMagnitude
    );

    switch (sortOption) {
      case "mag_desc":
        result = [...result].sort(
          (a, b) => (b.magnitude || 0) - (a.magnitude || 0)
        );
        break;
      case "mag_asc":
        result = [...result].sort(
          (a, b) => (a.magnitude || 0) - (b.magnitude || 0)
        );
        break;
      case "time_desc":
        result = [...result].sort(
          (a, b) => new Date(b.occurred_at) - new Date(a.occurred_at)
        );
        break;
      case "time_asc":
        result = [...result].sort(
          (a, b) => new Date(a.occurred_at) - new Date(b.occurred_at)
        );
        break;
      default:
        break;
    }

    return result;
  }, [earthquakes, minMagnitude, sortOption]);

  return (
    <div className="app">
      <Header onRefresh={() => loadData(true)} isRefreshing={refreshing} />

      <main className="main-content">
        {loading && (
          <div className="loading-state">🌍 Loading live world data...</div>
        )}

        {!loading && error && <div className="error-state">{error}</div>}

        {!loading && !error && (
          <>
            <Stats earthquakes={visibleEarthquakes} />

            <FilterBar
              minMagnitude={minMagnitude}
              onMagnitudeChange={setMinMagnitude}
              sortOption={sortOption}
              onSortChange={setSortOption}
            />

            <EarthquakeMap earthquakes={visibleEarthquakes} />

            <EarthquakeList earthquakes={visibleEarthquakes} />
          </>
        )}
      </main>

      <footer className="footer">
        Data sources: USGS Earthquake Hazards Program &amp; Open-Meteo. Updated
        via a scheduled backend fetch script.
      </footer>
    </div>
  );
}
