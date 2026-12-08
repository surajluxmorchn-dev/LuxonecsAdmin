import './StatCards.css';

export default function StatCards({ stats }) {
  const cards = [
    {
      title: 'Average rating',
      value: `★ ${stats.avgRating}`,
      change: stats.avgRatingChange,
      isPositiveGood: true
    },
    {
      title: 'Fulfillment rate',
      value: `${stats.fulfillmentRate}%`,
      change: stats.fulfillmentChange,
      isPositiveGood: true
    },
    {
      title: 'Cancellation rate',
      value: `${stats.cancellationRate}%`,
      change: stats.cancellationChange,
      isPositiveGood: false // lower cancellation is good!
    },
    {
      title: 'Total bookings',
      value: stats.totalBookings.toLocaleString(),
      change: stats.totalBookingsChange,
      isPositiveGood: true
    },
    {
      title: 'Vendor earnings',
      value: stats.earnings,
      change: stats.earningsChange,
      isPositiveGood: true
    }
  ];

  return (
    <section className="vp-kpi-grid">
      {cards.map((card, i) => {
        const isUp = card.change >= 0;
        const isGood = card.isPositiveGood ? isUp : !isUp;
        const arrow = isUp ? '▲' : '▼';
        const absChange = Math.abs(card.change).toFixed(1);
        const colorClass = isGood ? 'stat-positive' : 'stat-negative';

        return (
          <div key={i} className="vp-kpi-card">
            <div className="vp-kpi-title">{card.title}</div>
            <div className="vp-kpi-value">{card.value}</div>
            <div className={`vp-kpi-change ${colorClass}`}>
              <span className="vp-kpi-arrow">{arrow}</span>
              <span>{absChange}% vs previous</span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
