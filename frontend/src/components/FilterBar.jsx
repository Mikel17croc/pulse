const MAGNITUDE_FILTERS = [
  { label: "All", value: 0 },
  { label: "2.0+", value: 2 },
  { label: "4.0+", value: 4 },
  { label: "5.0+", value: 5 },
];

const SORT_OPTIONS = [
  { label: "Strongest First", value: "mag_desc" },
  { label: "Weakest First", value: "mag_asc" },
  { label: "Newest First", value: "time_desc" },
  { label: "Oldest First", value: "time_asc" },
];

export default function FilterBar({
  minMagnitude,
  onMagnitudeChange,
  sortOption,
  onSortChange,
}) {
  return (
    <section className="filter-bar">
      <div className="filter-group">
        <span className="filter-title">Magnitude</span>
        <div className="filter-buttons">
          {MAGNITUDE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              className={`filter-btn ${
                minMagnitude === filter.value ? "active" : ""
              }`}
              onClick={() => onMagnitudeChange(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-title">Sort</span>
        <select
          className="sort-select"
          value={sortOption}
          onChange={(e) => onSortChange(e.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
