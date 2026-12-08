import 'react';
import './DocumentDetails.css';

export const DocumentDetails = ({ doc }) => {
  if (!doc) return null;

  return (
    <div className="doc-details-card">
      <h3 className="doc-details-title">Document details</h3>

      <div className="doc-details-grid">
        <div className="doc-detail-item">
          <span className="detail-label">Filename</span>
          <span className="detail-value value-filename">{doc.filename}</span>
        </div>

        <div className="doc-detail-item">
          <span className="detail-label">Uploaded by</span>
          <span className="detail-value">{doc.uploadedBy}</span>
        </div>

        <div className="doc-detail-item">
          <span className="detail-label">Uploaded on</span>
          <span className="detail-value">{doc.uploadedOn}</span>
        </div>

        <div className="doc-detail-item">
          <span className="detail-label">File type / size</span>
          <span className="detail-value">{doc.fileType} &middot; {doc.fileSize}</span>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetails;
