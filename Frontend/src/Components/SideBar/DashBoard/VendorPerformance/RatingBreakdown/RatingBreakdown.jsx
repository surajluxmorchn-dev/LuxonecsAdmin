import './RatingBreakdown.css';

export default function RatingBreakdown({ rating = 4.4, totalReviews = '2,645', breakdown = [] }) {
  const defaultBreakdown = [
    { star: 5, percentage: 69, count: 1825 },
    { star: 4, percentage: 17, count: 450 },
    { star: 3, percentage: 7, count: 185 },
    { star: 2, percentage: 5, count: 132 },
    { star: 1, percentage: 2, count: 53 }
  ];

  const items = breakdown && breakdown.length > 0 ? breakdown : defaultBreakdown;

  return (
    <div className="vp-rating-card">
      <div className="vp-rating-header">
        <h3 className="vp-rating-title">Rating breakdown</h3>
        <span className="vp-rating-reviews-count">{totalReviews} reviews</span>
      </div>

      <div className="vp-rating-hero">
        <span className="vp-star-icon">★</span>
        <span className="vp-rating-number">{rating.toFixed(1)}</span>
      </div>

      <div className="vp-breakdown-list">
        {items.map((item) => (
          <div key={item.star} className="vp-breakdown-row" title={`${item.count || Math.round((item.percentage / 100) * 2645)} reviews`}>
            <div className="vp-breakdown-star-label">
              <span className="vp-mini-star">★</span> {item.star}
            </div>

            <div className="vp-breakdown-track">
              <div
                className="vp-breakdown-fill"
                style={{ width: `${item.percentage}%` }}
              />
            </div>

            <div className="vp-breakdown-pct">{item.percentage}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}
