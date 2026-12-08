import { useState, useEffect, useRef } from 'react';
import './ReviewDecision.css';
import { IconCheck } from '../icons/Icons';

export const ReviewDecision = ({
  doc,
  onVerify,
  onReject,
  actionCount = 0
}) => {
  const [checks, setChecks] = useState({
    readable: true,
    detailsMatch: true,
    validity: true
  });
  const [note, setNote] = useState('');
  const prevDocIdRef = useRef(doc?.id);

  const isLimitReached = actionCount >= 2;

  // Sync state when selected document changes
  useEffect(() => {
    if (doc && doc.id !== prevDocIdRef.current) {
      prevDocIdRef.current = doc.id;
      setChecks(doc.checks || { readable: true, detailsMatch: true, validity: true });
      setNote(doc.notes || '');
    }
  }, [doc]);

  const toggleCheck = (field) => {
    setChecks((prev) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleVerify = () => {
    if (isLimitReached) return;
    if (onVerify) {
      onVerify(doc.id, checks, note);
    }
  };

  const handleReject = () => {
    if (isLimitReached) return;
    if (onReject) {
      onReject(doc.id, checks, note);
    }
  };

  if (!doc) return null;

  return (
    <div className="review-decision-card">
      <div className="review-decision-header">
        <h3 className="review-decision-title">Review decision</h3>
      </div>

      {/* Verification Checkboxes */}
      <div className="review-checkboxes-row">
        <label className="custom-checkbox-label">
          <input
            type="checkbox"
            checked={checks.readable}
            onChange={() => toggleCheck('readable')}
            className="hidden-checkbox"
          />
          <span className={`checkbox-box ${checks.readable ? 'checked' : ''}`}>
            {checks.readable && <IconCheck size={12} />}
          </span>
          <span className="checkbox-text">Readable &amp; complete</span>
        </label>

        <label className="custom-checkbox-label">
          <input
            type="checkbox"
            checked={checks.detailsMatch}
            onChange={() => toggleCheck('detailsMatch')}
            className="hidden-checkbox"
          />
          <span className={`checkbox-box ${checks.detailsMatch ? 'checked' : ''}`}>
            {checks.detailsMatch && <IconCheck size={12} />}
          </span>
          <span className="checkbox-text">Business details match</span>
        </label>

        <label className="custom-checkbox-label">
          <input
            type="checkbox"
            checked={checks.validity}
            onChange={() => toggleCheck('validity')}
            className="hidden-checkbox"
          />
          <span className={`checkbox-box ${checks.validity ? 'checked' : ''}`}>
            {checks.validity && <IconCheck size={12} />}
          </span>
          <span className="checkbox-text">Within validity period</span>
        </label>
      </div>

      {/* Reviewer Notes Textarea */}
      <div className="reviewer-notes-section">
        <div className="notes-label-row">
          <span className="notes-label">Reviewer notes</span>
        </div>

        <textarea
          className="notes-textarea"
          rows={3}
          placeholder="Add a review note or explain what the vendor needs to update..."
          value={note}
          readOnly={isLimitReached}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {/* Actions Row */}
      <div className="review-actions-row">
        <span className="review-scope-hint">Applies to this document only</span>

        <div className="review-buttons-group">
          <button
            type="button"
            className="btn-decision btn-reject"
            onClick={handleReject}
            disabled={isLimitReached}
          >
            Reject
          </button>

          <button
            type="button"
            className="btn-decision btn-verify"
            onClick={handleVerify}
            disabled={isLimitReached}
          >
            <IconCheck size={14} />
            <span>Verify document</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewDecision;
