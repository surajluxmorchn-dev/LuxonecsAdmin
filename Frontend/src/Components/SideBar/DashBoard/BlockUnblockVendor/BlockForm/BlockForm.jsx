import { useState, useEffect } from 'react';
import './BlockForm.css';
import {
  ChevronDownIcon,
  LockIcon,
  UnlockIcon,
  CheckIcon
} from '../icons/Icons';
import vendorData from '../data/vendorData.json';

const { reasonOptions = [], durationOptions = [] } = vendorData;

export const BlockForm = ({ vendor, onBlockVendor, onUnblockVendor, onUpdateNotes }) => {
  const isBlocked = vendor?.status === 'Blocked';

  // Form states initialized with vendor values
  const [reason, setReason] = useState(
    vendor?.blockedReason || reasonOptions[0] || 'Policy Violation'
  );
  const [duration, setDuration] = useState(
    vendor?.blockedDuration || durationOptions[0] || '24 Hours'
  );
  const [customDate, setCustomDate] = useState('');
  const [internalNote, setInternalNote] = useState(
    vendor?.blockedNote || vendor?.blockedReason || ''
  );

  // Block Options Checkboxes
  const [hideListings, setHideListings] = useState(
    vendor?.listingsHidden !== undefined ? vendor.listingsHidden : true
  );
  const [stopBookings, setStopBookings] = useState(
    vendor?.bookingsStopped !== undefined ? vendor.bookingsStopped : true
  );
  const [holdPayouts, setHoldPayouts] = useState(
    vendor?.payoutsHeld !== undefined ? vendor.payoutsHeld : true
  );
  const [emailVendor, setEmailVendor] = useState(true);

  useEffect(() => {
    if (vendor) {
      setReason(vendor.blockedReason || reasonOptions[0] || 'Policy Violation');
      setDuration(vendor.blockedDuration || durationOptions[0] || '24 Hours');
      setInternalNote(vendor.blockedNote || vendor.blockedReason || '');
      setHideListings(vendor.listingsHidden !== undefined ? vendor.listingsHidden : true);
      setStopBookings(vendor.bookingsStopped !== undefined ? vendor.bookingsStopped : true);
      setHoldPayouts(vendor.payoutsHeld !== undefined ? vendor.payoutsHeld : true);
      setEmailVendor(true); // Email is required and checked by default
    }
  }, [vendor]);

  if (!vendor) return null;

  const handleBlockSubmit = (e) => {
    e.preventDefault();
    if (!emailVendor || !vendor?.email) return;
    if (duration === 'Custom Date' && !customDate) return;

    const formattedDuration =
      duration === 'Custom Date' && customDate
        ? `Until ${new Date(customDate).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}`
        : duration;

    onBlockVendor({
      vendorId: vendor.id,
      vendorName: vendor.name,
      reason,
      duration: formattedDuration,
      internalNote: internalNote.trim() || reason,
      hideListings,
      stopBookings,
      holdPayouts,
      emailVendor: true
    });
  };

  const handleUnblockClick = (e) => {
    e.preventDefault();
    if (!emailVendor || !vendor?.email) return;

    onUnblockVendor({
      vendorId: vendor.id,
      vendorName: vendor.name,
      unblockNote: internalNote.trim() || 'Issue resolved and verified by admin',
      reason,
      duration,
      restoreListings: true,
      resumeBookings: true,
      releasePayouts: true,
      emailVendor: true,
      isEarlyUnblock: true
    });
  };

  const handleUpdateNotesClick = (e) => {
    e.preventDefault();
    const formattedDuration =
      duration === 'Custom Date' && customDate
        ? `Until ${new Date(customDate).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}`
        : duration;

    onUpdateNotes?.({
      vendorId: vendor.id,
      reason,
      duration: formattedDuration,
      internalNote: internalNote.trim()
    });
  };

  return (
    <div className="bu-block-form-container">
      <form onSubmit={isBlocked ? handleUnblockClick : handleBlockSubmit} className="bu-form">
        {/* Reason & Duration Row */}
        <div className="bu-form-row-2col">
          <div className="bu-form-group">
            <label className="bu-form-label" htmlFor="block-reason">
              Reason
            </label>
            <div className="bu-select-wrapper">
              <select
                id="block-reason"
                className="bu-form-select"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {reasonOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <span className="bu-select-chevron">
                <ChevronDownIcon size={16} color="#64748b" />
              </span>
            </div>
          </div>

          <div className="bu-form-group">
            <label className="bu-form-label" htmlFor="block-duration">
              Block duration
            </label>
            <div className="bu-select-wrapper">
              <select
                id="block-duration"
                className="bu-form-select"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                {durationOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <span className="bu-select-chevron">
                <ChevronDownIcon size={16} color="#64748b" />
              </span>
            </div>
          </div>
        </div>

        {/* Custom Date Calendar Picker */}
        {duration === 'Custom Date' && (
          <div className="bu-form-group">
            <label className="bu-form-label" htmlFor="custom-date-picker">
              Select block end date
            </label>
            <input
              id="custom-date-picker"
              type="date"
              className="bu-form-input bu-date-input"
              value={customDate}
              min={new Date().toISOString().split('T')[0]}
              onClick={(e) => e.target.showPicker && e.target.showPicker()}
              onChange={(e) => setCustomDate(e.target.value)}
              required
            />
          </div>
        )}

        {/* Internal note input */}
        <div className="bu-form-group">
          <label className="bu-form-label" htmlFor="internal-note">
            Internal note
          </label>
          <input
            id="internal-note"
            type="text"
            className="bu-form-input"
            placeholder="What happened? This is saved in the history."
            value={internalNote}
            onChange={(e) => setInternalNote(e.target.value)}
          />
        </div>

        {/* Option Action Cards with Checkboxes */}
        <div className="bu-options-list">
          {/* Option 1 */}
          <label
            className={`bu-option-card ${hideListings ? 'checked' : ''} ${isBlocked ? 'disabled' : ''}`}
            onClick={(e) => isBlocked && e.preventDefault()}
          >
            <div className="bu-checkbox-custom">
              <input
                type="checkbox"
                checked={hideListings}
                disabled={isBlocked}
                onChange={(e) => !isBlocked && setHideListings(e.target.checked)}
              />
              <span className="bu-checkmark">
                {hideListings && <CheckIcon size={12} color="#ffffff" />}
              </span>
            </div>
            <div className="bu-option-content">
              <div className="bu-option-title">Hide all listings</div>
              <div className="bu-option-desc">
                Customers will not see this vendor's turfs, menus or events.
              </div>
            </div>
          </label>

          {/* Option 2 */}
          <label
            className={`bu-option-card ${stopBookings ? 'checked' : ''} ${isBlocked ? 'disabled' : ''}`}
            onClick={(e) => isBlocked && e.preventDefault()}
          >
            <div className="bu-checkbox-custom">
              <input
                type="checkbox"
                checked={stopBookings}
                disabled={isBlocked}
                onChange={(e) => !isBlocked && setStopBookings(e.target.checked)}
              />
              <span className="bu-checkmark">
                {stopBookings && <CheckIcon size={12} color="#ffffff" />}
              </span>
            </div>
            <div className="bu-option-content">
              <div className="bu-option-title">Stop new bookings</div>
              <div className="bu-option-desc">
                Existing confirmed bookings are not changed.
              </div>
            </div>
          </label>

          {/* Option 3 */}
          <label
            className={`bu-option-card ${holdPayouts ? 'checked' : ''} ${isBlocked ? 'disabled' : ''}`}
            onClick={(e) => isBlocked && e.preventDefault()}
          >
            <div className="bu-checkbox-custom">
              <input
                type="checkbox"
                checked={holdPayouts}
                disabled={isBlocked}
                onChange={(e) => !isBlocked && setHoldPayouts(e.target.checked)}
              />
              <span className="bu-checkmark">
                {holdPayouts && <CheckIcon size={12} color="#ffffff" />}
              </span>
            </div>
            <div className="bu-option-content">
              <div className="bu-option-title">
                Hold pending payouts ({vendor.pendingPayout || '₹0'})
              </div>
              <div className="bu-option-desc">
                Payouts resume when the vendor is unblocked.
              </div>
            </div>
          </label>

          {/* Option 4 */}
          <label
            className={`bu-option-card ${emailVendor ? 'checked' : ''}`}
            onClick={() => setEmailVendor(!emailVendor)}
          >
            <div className="bu-checkbox-custom">
              <input
                type="checkbox"
                checked={emailVendor}
                onChange={(e) => setEmailVendor(e.target.checked)}
              />
              <span className="bu-checkmark">
                {emailVendor && <CheckIcon size={12} color="#ffffff" />}
              </span>
            </div>
            <div className="bu-option-content">
              <div className="bu-option-title">
                Email the vendor about this action <span className="bu-required-tag">(Required to {isBlocked ? 'unblock' : 'block'})</span>
              </div>
              <div className="bu-option-desc">
                Sends {isBlocked ? 'reactivation' : 'block'} notice to {vendor.email || 'the vendor registered email'}
              </div>
            </div>
          </label>
        </div>

        {!emailVendor && (
          <div className="bu-email-required-hint">
            ⚠️ Mail sending is required to {isBlocked ? 'unblock' : 'block'} this vendor. Please check the email option above.
          </div>
        )}

        {/* Action Button */}
        <div className="bu-form-actions">
          {isBlocked ? (
            <>
              <button
                type="button"
                className="bu-btn-update-notes"
                onClick={handleUpdateNotesClick}
                title="Save changes to reason and internal note"
              >
                Save Notes
              </button>
              <button
                type="button"
                className="bu-btn-unblock"
                onClick={handleUnblockClick}
                disabled={!emailVendor}
                title={!emailVendor ? 'Email notification must be sent to unblock' : 'Unblock vendor before or at duration end'}
              >
                <UnlockIcon size={16} />
                Unblock Vendor
              </button>
            </>
          ) : (
            <button
              type="submit"
              className="bu-btn-block"
              disabled={!emailVendor}
              title={!emailVendor ? 'Email notification must be sent to block' : 'Block vendor'}
            >
              <LockIcon size={16} />
              Block Vendor
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default BlockForm;