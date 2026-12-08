import "./Statscards.css";

const RATING_LEVELS = [
  { star: 5, color: "#0c6b5e" },
  { star: 4, color: "#32a2a8" },
  { star: 3, color: "#f1c243" },
  { star: 2, color: "#ee8a41" },
  { star: 1, color: "#db4e47" },
];

const RADIUS = 72;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const StatsCards = ({
  reviews = [],
  totalReviews = 0,
  pendingReviews = 0,
  averageRating: filteredAverageRating = 0,
  totalReviewsChange,
  ratingFilter,
  onRatingSelect,
  dashboardData,
}) => {
  // Use backend dashboard statistics when available
  const baseTotal = totalReviews;

  const averageRating = Number(
    dashboardData?.averageRating ?? filteredAverageRating
  );

  // Backend star rating breakdown
  const backendBreakdown = dashboardData?.starRatingBreakdown;

  const breakdown = RATING_LEVELS.map(({ star, color }) => {
    let count = 0;
    let percent = 0;

    if (Array.isArray(backendBreakdown)) {
      const backendItem = backendBreakdown.find(
        (item) => Number(item.starRating) === star
      );

      count = Number(backendItem?.reviewCount ?? 0);
      percent = Number(backendItem?.percentage ?? 0);
    } else {
      // Fallback when backend breakdown is unavailable
      count = reviews.filter(
        (review) => Math.floor(Number(review.rating)) === star
      ).length;

      percent = baseTotal
        ? Math.round((count / baseTotal) * 100)
        : 0;
    }

    const segment = baseTotal
      ? (percent / 100) * CIRCUMFERENCE
      : 0;

    return {
      star,
      color,
      count,
      percent,
      segment,
    };
  });

  let cumulativeOffset = 0;

  return (
    <section className="stats-overview-card">
      <div className="donut-wrapper">
        <svg
          className="donut-svg"
          viewBox="0 0 180 180"
          aria-label="Average rating breakdown"
        >
          <circle
            cx="90"
            cy="90"
            r={RADIUS}
            fill="none"
            stroke="#e6ece9"
            strokeWidth="22"
          />

          {baseTotal > 0 &&
            breakdown.map(({ star, color, segment }) => {
              if (segment === 0) return null;

              const offset = -cumulativeOffset;
              cumulativeOffset += segment;

              return (
                <circle
                  key={star}
                  cx="90"
                  cy="90"
                  r={RADIUS}
                  fill="none"
                  stroke={color}
                  strokeWidth="22"
                  strokeDasharray={`${segment} ${CIRCUMFERENCE}`}
                  strokeDashoffset={offset}
                  transform="rotate(-90 90 90)"
                />
              );
            })}
        </svg>

        <div className="donut-center">
          <div className="donut-score">
            {averageRating.toFixed(1)}
          </div>

          <div className="donut-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={
                  star <= Math.round(averageRating)
                    ? "star filled"
                    : "star"
                }
              >
                ★
              </span>
            ))}
          </div>

          <div className="donut-sub">
            Based on {baseTotal.toLocaleString()} reviews
          </div>
        </div>
      </div>

      <div className="rating-bars">
        {breakdown.map(({ star, color, percent }) => {
          const isSelected = ratingFilter === String(star);
          const isDimmed =
            ratingFilter !== "All" && !isSelected;

          return (
            <button
              key={star}
              type="button"
              className={`rating-bar-row ${isSelected ? "selected" : ""} ${
                isDimmed ? "dimmed" : ""
              }`}
              onClick={() =>
                onRatingSelect(
                  isSelected ? "All" : String(star)
                )
              }
            >
              <span className="bar-label">
                {star}
                <span className="bar-star">★</span>
              </span>

              <span className="bar-track">
                <span
                  className="bar-fill"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: color,
                  }}
                />
              </span>

              <span className="bar-percent">
                {percent}%
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="rating-hint"
        onClick={() =>
          ratingFilter !== "All" && onRatingSelect("All")
        }
      >
        {ratingFilter === "All"
          ? "Tap a rating to filter reviews"
          : `Showing ${ratingFilter}★ reviews — Tap to clear filter`}
      </button>

      <div className="stats-footer">
        <div className="footer-stat">
          <div className="footer-value">
            {totalReviews.toLocaleString()}
          </div>

          <div className="footer-label">
            Total reviews
          </div>

          <div className="footer-meta positive">
            ↑ {totalReviewsChange}% vs last month
          </div>
        </div>

        <div className="footer-stat">
          <div className="footer-value">
            {filteredAverageRating.toFixed(1)}
          </div>

          <div className="footer-label">
            Average rating
          </div>

          <div className="donut-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={
                  star <= Math.round(filteredAverageRating)
                    ? "star filled"
                    : "star"
                }
              >
                ★
              </span>
            ))}
          </div>
        </div>

        <div className="footer-stat">
          <div className="footer-value">
            {pendingReviews.toLocaleString()}
          </div>

          <div className="footer-label">
            Pending reviews
          </div>

          <div className="footer-meta danger">
            Requires action
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsCards;