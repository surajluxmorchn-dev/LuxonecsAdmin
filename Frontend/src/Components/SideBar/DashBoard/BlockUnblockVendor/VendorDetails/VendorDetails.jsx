import { useMemo } from 'react';
import './VendorDetails.css';

export const VendorDetails = ({ vendor, history = [] }) => {
  if (!vendor) return null;

  const isBlocked = vendor.status === 'Blocked';

  // Number of times this specific store has been blocked
  const timesBlocked = useMemo(() => {
    const historyBlockCount = history.filter(
      (h) => h.vendor === vendor.name && h.action?.toLowerCase() === 'blocked'
    ).length;

    return Math.max(isBlocked ? 1 : 0, historyBlockCount);
  }, [history, vendor.name, isBlocked]);

  return (
    <div className="bu-vendor-details-header">
      {/* Vendor Profile Header */}
      <div className="bu-details-profile">
        <div className={`bu-details-avatar ${isBlocked ? 'blocked' : 'active'}`}>
          {vendor.initials}
        </div>
        <div className="bu-details-meta">
          <div className="bu-details-name-row">
            <h2 className="bu-details-name">{vendor.name}</h2>
            <span className={`bu-details-status-badge ${isBlocked ? 'blocked' : 'active'}`}>
              {vendor.status}
            </span>
          </div>
          <p className="bu-details-subtitle">
            {vendor.vendorId || vendor.id} · {vendor.category} · {vendor.city}
          </p>
        </div>
      </div>

      {/* 2 Metric Cards for this vendor */}
      <div className="bu-vendor-substats-grid">
        <div className="bu-vendor-substat-card">
          <div className="bu-substat-label">Currently blocked</div>
          <div className="bu-substat-value">{timesBlocked}</div>
        </div>

        <div className="bu-vendor-substat-card">
          <div className="bu-substat-label">Actions this month</div>
          <div className="bu-substat-value">
            {vendor.actionsThisMonth || vendor.pendingPayout || '₹0'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorDetails;
