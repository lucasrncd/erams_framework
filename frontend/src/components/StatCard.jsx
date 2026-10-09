import "../css/StatCard.css";

/**
 * StatCard — Reusable KPI card for the Statistics section.
 *
 * Props:
 *   label  {string}  Card title          (e.g. "Total Request")
 *   sub    {string}  Subtitle / period   (e.g. "All time")
 *   value  {number}  Prominent count     (e.g. 10)
 *   id     {string}  HTML id for testing (optional)
 */
export default function StatCard({ label, sub, value, id }) {
  return (
    <article
      id={id}
      className="stat-card"
      aria-label={`${label}: ${value}`}
    >
      {/* Left maroon accent bar */}
      <span className="stat-card__accent" aria-hidden="true" />

      <div className="stat-card__inner">
        <div className="stat-card__info">
          <span className="stat-card__label">{label}</span>
          <span className="stat-card__sub">{sub}</span>
        </div>
        <span className="stat-card__value" aria-hidden="true">
          {value}
        </span>
      </div>
    </article>
  );
}
