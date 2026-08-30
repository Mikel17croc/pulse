import EarthquakeCard from "./EarthquakeCard.jsx";

export default function EarthquakeList({ earthquakes }) {
  if (earthquakes.length === 0) {
    return (
      <div className="empty-state">
        🌎 No earthquake data available right now.
      </div>
    );
  }

  return (
    <section className="eq-grid">
      {earthquakes.map((eq) => (
        <EarthquakeCard key={eq.id} earthquake={eq} />
      ))}
    </section>
  );
}
