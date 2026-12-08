import { useState, useMemo, useEffect, useRef } from 'react';
import './DocumentVerification.css';

import Breadcrumb from './Breadcrumb/Breadcrumb';
import VendorSummary from './VendorSummary/VendorSummary';
import DocumentList from './DocumentList/DocumentList';
import DocumentPreview from './DocumentPreview/DocumentPreview';
import ReviewDecision from './ReviewDecision/ReviewDecision';
import Footer from './Footer/Footer';
import VendorList from '../BlockUnblockVendor/VendorList/VendorList';
import { IconCheck, IconClose } from './icons/Icons';

import {
  getDocumentVendors,
  getVendorDocuments,
  rejectDocument,
  verifyDocument
} from '../../../../API/documentVerificationApi.js';
import { getVendors } from '../../../../API/vendorManagementApi.js';

const ACTION_COUNT_STORAGE_KEY = 'document-verification-action-counts';
const REVIEWER_ID = import.meta.env.VITE_REVIEWER_ID || 'admin';
const REVIEWER_NAME = import.meta.env.VITE_REVIEWER_NAME || 'Admin';

const mapDocument = (record) => {
  const status = (record.verificationStatus || 'PENDING').toLowerCase();
  const fileType = record.documentName?.split('.').pop()?.toUpperCase() || 'FILE';
  const categories = {
    LEGAL: 'Legal documents',
    BUSINESS: 'Business documents',
    IDENTITY: 'Identity documents'
  };
  const titles = {
    AADHAAR_FRONT: 'Aadhaar card (front)',
    AADHAAR_BACK: 'Aadhaar card (back)',
    PAN: 'PAN card',
    GST_CERTIFICATE: 'GST certificate',
    BANK_PROOF: 'Bank proof'
  };
  return {
    ...record,
    id: record.documentId,
    category: categories[record.documentCategory] || record.documentCategory || 'Business documents',
    title: titles[record.documentType] || record.documentType || record.documentName || 'Vendor document',
    filename: record.documentName || record.documentType || 'document',
    fileType,
    fileSize: '',
    date: record.reviewedAt
      ? new Date(record.reviewedAt).toLocaleDateString('en-GB')
      : '',
    status: status.charAt(0).toUpperCase() + status.slice(1),
    uploadedBy: record.vendorName || '',
    uploadedOn: record.reviewedAt
      ? new Date(record.reviewedAt).toLocaleString('en-GB')
      : '',
    fileUrl: record.documentPath,
    checks: {
      readable: record.readableAndComplete ?? true,
      detailsMatch: record.businessDetailsMatch ?? true,
      validity: record.withinValidityPeriod ?? true
    },
    notes: record.reviewerNotes || record.remarks || ''
  };
};

const mapDocumentVendor = (record, vendorRecords) => {
  const vendor = vendorRecords.find((item) => item.vendorId === record.vendorId);
  const categoryLabels = {
    DINING: 'Dining',
    EVENTS: 'Events',
    ACTIVITY: 'Activity',
    PLAY: 'Play',
    STORE: 'Store'
  };
  const name = record.vendorName || vendor?.vendorName || record.vendorId;
  return {
    id: record.vendorId,
    name,
    initials: name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    category: categoryLabels[vendor?.category] || vendor?.category || 'Vendor',
    city: vendor?.city || '',
    location: [vendor?.city, vendor?.state].filter(Boolean).join(', '),
    status: vendor?.vendorStatus === 'BLOCKED' ? 'Blocked' : 'Active',
    contactPerson: name,
    role: 'Vendor'
  };
};

const loadDocActionCounts = () => {
  try {
    const storedCounts = window.localStorage.getItem(ACTION_COUNT_STORAGE_KEY);
    if (!storedCounts) return {};

    const parsedCounts = JSON.parse(storedCounts);
    if (parsedCounts && typeof parsedCounts === 'object' && !Array.isArray(parsedCounts)) {
      return Object.fromEntries(
        Object.entries(parsedCounts).filter(([, count]) => Number.isInteger(count) && count >= 0)
      );
    }

    console.error('Stored document action counts have an invalid format.');
  } catch (error) {
    console.error('Unable to load document action counts.', error);
  }

  return {};
};

export const DocumentVerification = () => {
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [documentsByVendor, setDocumentsByVendor] = useState({});
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [vendorSearchTerm, setVendorSearchTerm] = useState('');
  const [vendorFilterTab, setVendorFilterTab] = useState('All');
  const [lastReviewed, setLastReviewed] = useState('24 Oct 2026, 10:42 AM');
  const [reviewer] = useState('Priya Sharma');
  const [toastMessage, setToastMessage] = useState('');
  const [docActionCounts, setDocActionCounts] = useState(loadDocActionCounts);
  const [decisionPopup, setDecisionPopup] = useState(null);
  const popupTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current);
      }
    };
  }, []);
  const selectedVendor = vendors.find((item) => item.id === selectedVendorId);
  const documents = useMemo(() => {
    return selectedVendorId ? documentsByVendor[selectedVendorId] || [] : [];
  }, [selectedVendorId, documentsByVendor]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTION_COUNT_STORAGE_KEY, JSON.stringify(docActionCounts));
    } catch (error) {
      console.error('Unable to save document action counts.', error);
    }
  }, [docActionCounts]);

  useEffect(() => {
    let active = true;
    Promise.all([getDocumentVendors(), getVendors()])
      .then(([documentVendors, vendorRecords]) => {
        if (!active) return;
        setVendors(documentVendors.map((vendor) => mapDocumentVendor(vendor, vendorRecords)));
      })
      .catch((error) => {
        console.error('Unable to load document verification vendors.', error);
        if (active) setToastMessage(error.response?.data?.message || 'Unable to load vendors from the server.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedVendorId) return undefined;
    let active = true;
    getVendorDocuments(selectedVendorId)
      .then((records) => {
        if (!active) return;
        const mappedDocuments = records.map(mapDocument);
        setDocumentsByVendor((previous) => ({
          ...previous,
          [selectedVendorId]: mappedDocuments
        }));
        setSelectedDocId(
          mappedDocuments.find((document) => document.status === 'Pending')?.id ||
          mappedDocuments[0]?.id ||
          null
        );
      })
      .catch((error) => {
        console.error('Unable to load vendor documents.', error);
        if (active) setToastMessage(error.response?.data?.message || 'Unable to load this vendor’s documents.');
      });
    return () => {
      active = false;
    };
  }, [selectedVendorId]);

  // Dynamic overall metrics for VendorSummary
  const counts = useMemo(() => {
    const uploaded = documents.length;
    const verified = documents.filter((d) => d.status === 'Verified').length;
    const pending = documents.filter((d) => d.status === 'Pending').length;
    const rejected = documents.filter((d) => d.status === 'Rejected').length;
    return { uploaded, verified, pending, rejected };
  }, [documents]);

  const vendorCounts = useMemo(() => ({
    all: vendors.length,
    active: vendors.filter((item) => item.status === 'Active').length,
    blocked: vendors.filter((item) => item.status === 'Blocked').length
  }), [vendors]);

  const filteredVendors = useMemo(() => vendors.filter((item) => {
    const query = vendorSearchTerm.trim().toLowerCase();
    const matchesStatus =
      vendorFilterTab === 'Active'
        ? item.status === 'Active'
        : vendorFilterTab === 'Blocked'
          ? item.status === 'Blocked'
          : true;
    const matchesSearch = [item.name, item.id, item.city]
      .some((value) => value.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  }), [vendors, vendorSearchTerm, vendorFilterTab]);

  // Counts for status filters
  const filterCounts = useMemo(() => {
    return {
      all: documents.length,
      pending: documents.filter((d) => d.status === 'Pending').length,
      rejected: documents.filter((d) => d.status === 'Rejected').length,
      verified: documents.filter((d) => d.status === 'Verified').length
    };
  }, [documents]);

  // Currently selected document
  const selectedDoc = useMemo(() => {
    if (!selectedDocId) return null;
    return documents.find((d) => d.id === selectedDocId) || null;
  }, [documents, selectedDocId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const getFormattedNow = () => {
    const now = new Date();
    return now.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleVerify = async (id, checks, note) => {
    const currentCount = docActionCounts[id] || 0;
    if (currentCount >= 2) return;
    const currentTitle = selectedDoc?.title;
    try {
      const updatedRecord = await verifyDocument(id, {
        reviewerId: REVIEWER_ID,
        reviewerName: REVIEWER_NAME,
        readableAndComplete: checks.readable,
        businessDetailsMatch: checks.detailsMatch,
        withinValidityPeriod: checks.validity,
        reviewerNotes: note
      });
      const updatedDocument = mapDocument(updatedRecord);
      setDocActionCounts((prev) => ({ ...prev, [id]: currentCount + 1 }));
      setDocumentsByVendor((prev) => ({
        ...prev,
        [selectedVendorId]: (prev[selectedVendorId] || []).map((doc) =>
          doc.id === id ? updatedDocument : doc
        )
      }));
      setLastReviewed(getFormattedNow());

      setDecisionPopup({
        type: 'verify',
        title: 'Document Verified',
        docTitle: currentTitle
      });

      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
      popupTimerRef.current = setTimeout(() => {
        setDecisionPopup(null);
        setSelectedDocId(null);
      }, 1300);
    } catch (error) {
      console.error('Unable to verify document.', error);
      showToast(error.response?.data?.message || 'Unable to verify document.');
    }
  };

  const handleReject = async (id, checks, note) => {
    const currentCount = docActionCounts[id] || 0;
    if (currentCount >= 2) return;
    const currentTitle = selectedDoc?.title;
    const rejectionReason = note.trim() || 'Document rejected during admin review.';
    try {
      const updatedRecord = await rejectDocument(id, {
        reviewerId: REVIEWER_ID,
        reviewerName: REVIEWER_NAME,
        readableAndComplete: checks.readable,
        businessDetailsMatch: checks.detailsMatch,
        withinValidityPeriod: checks.validity,
        reviewerNotes: note,
        rejectionReason
      });
      const updatedDocument = mapDocument(updatedRecord);
      setDocActionCounts((prev) => ({ ...prev, [id]: currentCount + 1 }));
      setDocumentsByVendor((prev) => ({
        ...prev,
        [selectedVendorId]: (prev[selectedVendorId] || []).map((doc) =>
          doc.id === id ? updatedDocument : doc
        )
      }));
      setLastReviewed(getFormattedNow());
      setDecisionPopup({
        type: 'reject',
        title: 'Document Rejected',
        docTitle: currentTitle
      });

      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
      popupTimerRef.current = setTimeout(() => {
        setDecisionPopup(null);
        setSelectedDocId(null);
      }, 1300);
    } catch (error) {
      console.error('Unable to reject document.', error);
      showToast(error.response?.data?.message || 'Unable to reject document.');
    }
  };

  const getVendorDocClass = (vendor) => {
    const docs = documentsByVendor[vendor.id] || [];
    if (docs.length === 0) return '';
    const allVerified = docs.every((d) => d.status === 'Verified');
    if (allVerified) return 'doc-status-verified';
    return '';
  };

  return (
    <div className="doc-verification-page">
      {decisionPopup && (
        <div className="decision-popup-overlay" role="dialog" aria-modal="true">
          <div className="decision-popup-card">
            <div className={`decision-popup-icon ${decisionPopup.type}`}>
              {decisionPopup.type === 'verify' ? (
                <IconCheck size={40} />
              ) : (
                <IconClose size={38} />
              )}
            </div>
            <h3 className="decision-popup-title">{decisionPopup.title}</h3>
            {decisionPopup.docTitle && (
              <p className="decision-popup-doc">{decisionPopup.docTitle}</p>
            )}
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="doc-verification-main">
        <Breadcrumb />

        {selectedVendor ? (
          <>
            <VendorSummary
              vendor={selectedVendor}
              counts={counts}
              onCancel={() => {
                setSelectedVendorId(null);
                setSelectedDocId(null);
              }}
            />

            <div className="doc-verification-grid">
              <div className="grid-left-col">
                <DocumentList
                  documents={documents}
                  selectedDocId={selectedDocId}
                  onSelectDoc={(id) => setSelectedDocId(id)}
                  activeFilter={activeFilter}
                  onFilterChange={(filter) => setActiveFilter(filter)}
                  filterCounts={filterCounts}
                />
              </div>

              <div className="grid-right-col">
                <DocumentPreview
                  doc={selectedDoc}
                  onDownload={(doc) => showToast(`✓ "${doc.filename}" downloaded successfully.`)}
                  onClose={() => setSelectedDocId(null)}
                />

                {selectedDoc && (
                  <ReviewDecision
                    doc={selectedDoc}
                    onVerify={handleVerify}
                    onReject={handleReject}
                    actionCount={docActionCounts[selectedDoc?.id] || 0}
                  />
                )}
              </div>
            </div>

            <Footer lastReviewed={lastReviewed} reviewer={reviewer} />
          </>
        ) : (
          <div className="vendor-picker-grid">
            <VendorList
              vendors={filteredVendors}
              selectedVendorId={selectedVendorId}
              onSelectVendor={(id) => {
                setSelectedVendorId(id);
                setSelectedDocId(null);
                setActiveFilter('All');
              }}
              searchTerm={vendorSearchTerm}
              onSearchChange={setVendorSearchTerm}
              filterTab={vendorFilterTab}
              onFilterChange={setVendorFilterTab}
              counts={vendorCounts}
              showStatusFilters={false}
              showStatusBadge={false}
              getVendorClassName={getVendorDocClass}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default DocumentVerification;
