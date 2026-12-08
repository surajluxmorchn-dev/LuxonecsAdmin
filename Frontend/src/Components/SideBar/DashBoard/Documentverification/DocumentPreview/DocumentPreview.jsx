import { useState } from 'react';
import './DocumentPreview.css';
import {
  IconDownload,
  IconMaximize,
  IconMinimize,
  IconLock,
  IconLandmark,
  IconClose
} from '../icons/Icons';
import DocumentDetails from '../DocumentDetails/DocumentDetails';

export const DocumentPreview = ({ doc, onDownload, onClose }) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!doc) {
    return (
      <div className="doc-preview-empty">
        <p>Select a document from the list to preview.</p>
      </div>
    );
  }

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 15, 160));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 15, 70));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  const handleDownload = async () => {
    const filename = doc.filename || `${doc.title}.pdf`;
    const rawUrl = doc.fileUrl || '/sample-trade-license.pdf';
    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedUrl = rawUrl.startsWith('/')
      ? `${baseUrl}${rawUrl.slice(1)}`
      : `${baseUrl}${rawUrl}`;

    try {
      const response = await fetch(normalizedUrl);
      if (!response.ok) throw new Error('Download request failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = normalizedUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    if (onDownload) {
      onDownload(doc);
    }
  };

  const details = doc.docDetails || {};

  return (
    <div className={`doc-preview-wrapper ${isFullscreen ? 'fullscreen-mode' : ''}`}>
      {/* Top Header of Preview Card */}
      <div className="doc-preview-header">
        <div className="doc-preview-title-group">
          <h2 className="doc-preview-heading">{doc.title}</h2>
          <span className={`doc-preview-status-badge badge-${doc.status.toLowerCase()}`}>
            <span className="preview-badge-dot"></span>
            {doc.status === 'Pending' ? 'Pending review' : doc.status}
          </span>
        </div>

        <div className="doc-preview-actions">
          <button
            className="preview-action-btn"
            onClick={handleDownload}
            title="Download document"
          >
            <IconDownload size={14} />
            <span>Download</span>
          </button>

          <button
            className="preview-icon-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <IconMinimize size={15} /> : <IconMaximize size={15} />}
          </button>

          {onClose && (
            <button
              className="preview-icon-btn"
              onClick={onClose}
              title="Close document"
            >
              <IconClose size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Main Body: Document Paper / PDF Viewer + Document Details */}
      <div className="doc-preview-body">
        <div className="doc-canvas-area">
          <div
            className="pdf-viewport"
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'top center'
            }}
          >
            {/* Render realistic PDF page sheet matching the reference document */}
            <div className="pdf-sheet-document">
              <div className="pdf-sheet-header">
                <div className="pdf-emblem-wrap">
                  <IconLandmark size={28} />
                </div>
                <h4 className="pdf-authority-text">
                  {details.authority || 'GOVERNMENT OF KARNATAKA'}
                </h4>
                <p className="pdf-sub-authority-text">
                  {details.subAuthority || 'Department of Verification & Records'}
                </p>
                <div className="pdf-header-divider"></div>
                <h3 className="pdf-heading-title">
                  {details.heading || doc.title.toUpperCase()}
                </h3>
                {details.subHeading && (
                  <p className="pdf-sub-heading-text">{details.subHeading}</p>
                )}
              </div>

              <div className="pdf-sheet-content">
                <div className="pdf-ref-badge">
                  <span>{details.refNo || `Ref: ${doc.filename}`}</span>
                </div>

                <div className="pdf-info-group">
                  <span className="pdf-info-label">Name of establishment / Entity:</span>
                  <span className="pdf-info-value-bold">
                    {details.entityName || 'UrbanPlay Sports Private Limited'}
                  </span>
                </div>

                <div className="pdf-info-group">
                  <span className="pdf-info-label">Address of premises:</span>
                  <span className="pdf-info-value">
                    {details.address || 'No. 42, 80 Feet Road, Indiranagar, Bengaluru, Karnataka - 560038'}
                  </span>
                </div>

                {details.description && (
                  <div className="pdf-info-group">
                    <span className="pdf-info-value">{details.description}</span>
                  </div>
                )}

                {details.dates && (
                  <div className="pdf-info-group pdf-dates-highlight">
                    <span className="pdf-info-value-bold">{details.dates}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Document Details Component */}
        <DocumentDetails doc={doc} />
      </div>

      {/* Viewer Bottom Status Bar with Zoom Controls */}
      <div className="doc-preview-footer">
        <div className="preview-page-info">
          Page 1 of 1 &middot; {doc.filename}
        </div>

        <div className="preview-zoom-controls">
          <button className="zoom-btn" onClick={handleZoomOut} title="Zoom out">&minus;</button>
          <span className="zoom-display" onClick={handleResetZoom} title="Reset zoom">{zoomLevel}%</span>
          <button className="zoom-btn" onClick={handleZoomIn} title="Zoom in">&#43;</button>
        </div>
      </div>

      <div className="doc-confidential-bar">
        <IconLock size={12} />
        <span>Confidential document &middot; For authorized verification use only</span>
      </div>
    </div>
  );
};

export default DocumentPreview;
