export default function Header({ onRefresh, isRefreshing }) {
  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo">🌍 PULSE</h1>
        <p className="subtitle">Live World Snapshot</p>
        <p className="tagline">Real-time earthquake and weather intelligence</p>
      </div>

      <div className="header-right">
        <div className="live-indicator">
          <span className="live-dot"></span>
          LIVE DATA
        </div>
        <button
          className="refresh-btn"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <span className={isRefreshing ? "spin" : ""}>↻</span>{" "}
          {isRefreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>
    </header>
  );
}
