import './StatCards.css';

export const StatCards = ({ totalVendors, blockedVendors, actionsThisMonth }) => {
  return (
    <div className="bu-stat-cards-grid">
      <div className="bu-stat-card">
        <div className="bu-stat-card-label">Vendors</div>
        <div className="bu-stat-card-value">{totalVendors}</div>
      </div>

      <div className="bu-stat-card">
        <div className="bu-stat-card-label">Currently blocked</div>
        <div className="bu-stat-card-value">{blockedVendors}</div>
      </div>

      <div className="bu-stat-card">
        <div className="bu-stat-card-label">Actions this month</div>
        <div className="bu-stat-card-value">{actionsThisMonth}</div>
      </div>
    </div>
  );
};

export default StatCards;
