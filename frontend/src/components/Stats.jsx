// Computes and displays dashboard-level statistics from the
// currently loaded earthquake data.
export default function Stats({ earthquakes }) {
  const total = earthquakes.length;

  const strongest = earthquakes.reduce((max, eq) => {
    return eq.magnitude != null && eq.magnitude > max ? eq.magnitude : max;
  }, 0);

  const average =
    total > 0
      ? earthquakes.reduce((sum, eq) => sum + (eq.magnitude || 0), 0) / total
      : 0;

  const lastUpdated = earthquakes.reduce((latest, eq) => {
    const t = eq.occurred_at ? new Date(eq.occurred_at).getTime() : 0;
    return t > latest ? t : latest;
  }, 0);

  const lastUpdatedLabel =
    lastUpdated > 0
      ? new Date(lastUpdated).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";

  return (
    <section className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon">🌎</div>
        <div className="stat-value">{total}</div>
        <div className="stat-label">Earthquakes</div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">🔴</div>
        <div className="stat-value">{strongest.toFixed(1)}</div>
        <div className="stat-label">Strongest</div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">📊</div>
        <div className="stat-value">{average.toFixed(1)}</div>
        <div className="stat-label">Average Magnitude</div>
      </div>

      <div className="stat-card">
        <div className="stat-icon">🕐</div>
        <div className="stat-value">{lastUpdatedLabel}</div>
        <div className="stat-label">Last Updated</div>
      </div>
    </section>
  );
}
