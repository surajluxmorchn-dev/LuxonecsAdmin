import 'react';
import './VendorSummary.css';
import { IconClose } from '../icons/Icons';

export const VendorSummary = ({ vendor, counts, onCancel }) => {
  return (
    <div className="vendor-summary-card">
      {onCancel && (
        <button
          type="button"
          className="vendor-cancel-btn"
          onClick={onCancel}
          aria-label="Cancel and return to vendors"
          title="Cancel"
        >
          <IconClose size={16} />
        </button>
      )}

      <div className="vendor-identity">
        <div className="vendor-avatar">
          {vendor.initials || 'US'}
        </div>
        <div className="vendor-info">
          <div className="vendor-title-row">
            <h2 className="vendor-name">{vendor.name}</h2>
          </div>
          <p className="vendor-meta-1">
            {vendor.id} &middot; {vendor.category} &middot; {vendor.location || vendor.city}
          </p>
          <p className="vendor-meta-2">
            {vendor.contactPerson || vendor.name} - {vendor.role || 'Shop owner'}
          </p>
        </div>
      </div>

      <div className="vendor-metrics">
        <div className="metric-item">
          <span className="metric-count metric-uploaded">{counts.uploaded}</span>
          <span className="metric-label">Uploaded</span>
          <div className="metric-bar bar-uploaded"></div>
        </div>

        <div className="metric-item">
          <span className="metric-count metric-verified">{counts.verified}</span>
          <span className="metric-label">Verified</span>
          <div className="metric-bar bar-verified"></div>
        </div>

        <div className="metric-item">
          <span className="metric-count metric-pending">{counts.pending}</span>
          <span className="metric-label">Pending review</span>
          <div className="metric-bar bar-pending"></div>
        </div>

        <div className="metric-item">
          <span className="metric-count metric-rejected">{counts.rejected}</span>
          <span className="metric-label">Rejected</span>
          <div className="metric-bar bar-rejected"></div>
        </div>
      </div>
    </div>
  );
};

export default VendorSummary;
