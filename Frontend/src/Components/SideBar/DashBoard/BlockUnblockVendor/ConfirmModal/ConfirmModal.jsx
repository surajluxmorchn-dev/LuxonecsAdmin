import './ConfirmModal.css';
import { CloseIcon, AlertCircleIcon, ShieldCheckIcon } from '../icons/Icons';

export const ConfirmModal = ({ isOpen, type, vendor, details, onConfirm, onCancel }) => {
  if (!isOpen || !vendor) return null;

  const isBlock = type === 'block';

  return (
    <div className="bu-modal-overlay" onClick={onCancel}>
      <div className="bu-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="bu-modal-header">
          <div className="bu-modal-icon-title">
            <span className={`bu-modal-icon ${isBlock ? 'block' : 'unblock'}`}>
              {isBlock ? <AlertCircleIcon size={20} color="#dc2626" /> : <ShieldCheckIcon size={20} color="#15803d" />}
            </span>
            <h3 className="bu-modal-title">
              {isBlock ? `Block "${vendor.name}"?` : `Unblock "${vendor.name}"?`}
            </h3>
          </div>
          <button type="button" className="bu-modal-close" onClick={onCancel} aria-label="Close">
            <CloseIcon size={16} color="#64748b" />
          </button>
        </div>

        <div className="bu-modal-body">
          {isBlock ? (
            <>
              <p className="bu-modal-message">
                Are you sure you want to suspend this vendor's privileges? This will take effect immediately.
              </p>
              <div className="bu-modal-summary-box">
                <div className="bu-summary-row">
                  <span className="bu-summary-label">Reason:</span>
                  <span className="bu-summary-val">{details.reason}</span>
                </div>
                <div className="bu-summary-row">
                  <span className="bu-summary-label">Duration:</span>
                  <span className="bu-summary-val">{details.duration}</span>
                </div>
                {details.internalNote && (
                  <div className="bu-summary-row">
                    <span className="bu-summary-label">Note:</span>
                    <span className="bu-summary-val">{details.internalNote}</span>
                  </div>
                )}
                <div className="bu-summary-row">
                  <span className="bu-summary-label">Actions:</span>
                  <span className="bu-summary-val">
                    {[
                      details.hideListings && 'Hide listings',
                      details.stopBookings && 'Stop new bookings',
                      details.holdPayouts && 'Hold payouts',
                      'Send notification email (Required)'
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="bu-modal-message">
                This will restore access for <strong>{vendor.name}</strong>. Their listings will be visible to users and payouts will resume.
              </p>
              <div className="bu-modal-summary-box">
                {vendor.blockedDuration && (
                  <div className="bu-summary-row">
                    <span className="bu-summary-label">Blocked Duration:</span>
                    <span className="bu-summary-val">{vendor.blockedDuration} (Early unblock allowed)</span>
                  </div>
                )}
                {details.reason && (
                  <div className="bu-summary-row">
                    <span className="bu-summary-label">Reason:</span>
                    <span className="bu-summary-val">{details.reason}</span>
                  </div>
                )}
                <div className="bu-summary-row">
                  <span className="bu-summary-label">Resolution Note:</span>
                  <span className="bu-summary-val">{details.unblockNote || 'Issue resolved'}</span>
                </div>
                <div className="bu-summary-row">
                  <span className="bu-summary-label">Notification:</span>
                  <span className="bu-summary-val">Send reactivation email to {vendor.email} (Required)</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="bu-modal-footer">
          <button type="button" className="bu-btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={isBlock ? 'bu-btn-confirm-block' : 'bu-btn-confirm-unblock'}
            onClick={onConfirm}
          >
            {isBlock ? 'Yes, Block Vendor' : 'Yes, Unblock Vendor'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
