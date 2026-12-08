import { useState, useMemo, useEffect, useCallback } from 'react';
import './BlockUnblockVendor.css';
import Breadcrumb from './Breadcrumb/Breadcrumb';
import StatCards from './StatCards/StatCards';
import VendorList from './VendorList/VendorList';
import VendorDetails from './VendorDetails/VendorDetails';
import BlockForm from './BlockForm/BlockForm';
import HistoryPage from './HistoryPage/HistoryPage';
import ConfirmModal from './ConfirmModal/ConfirmModal';
import vendorData from './data/vendorData.json';
import { CheckIcon, AlertCircleIcon } from './icons/Icons';
import {
  blockVendor,
  getVendorDashboard,
  getVendorHistory,
  getVendors,
  unblockVendor
} from '../../../../API/vendorManagementApi.js';

const ADMIN_ID = Number(import.meta.env.VITE_ADMIN_ID || 1);

const formatAmount = (amount) => {
  if (amount === null || amount === undefined) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
};

const mapVendor = (record) => {
  const existing = vendorData.vendors.find((vendor) => vendor.id === record.vendorId) || {};
  const categoryLabels = {
    DINING: 'Food and Catering',
    EVENTS: 'Event Management',
    ACTIVITY: 'Outdoor and Adventures',
    PLAY: 'Turf and Sports',
    STORE: 'Store'
  };
  return {
    ...existing,
    id: `${record.vendorId}|${record.category}`,
    vendorId: record.vendorId,
    name: record.vendorName || record.businessName || existing.name || record.vendorId,
    category: categoryLabels[record.category] || record.category || existing.category || 'Vendor',
    apiCategory: record.category,
    city: record.city || existing.city || '',
    status: record.vendorStatus === 'BLOCKED' ? 'Blocked' : 'Active',
    email: record.email || existing.email || '',
    phone: record.contactNumber || existing.phone || '',
    pendingPayout: formatAmount(record.pendingPayoutAmount),
    listingsHidden: record.hideListings,
    bookingsStopped: record.stopNewBooking,
    payoutsHeld: record.holdPendingPayouts
  };
};

const formatDate = (date) => date
  ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : '';

const mapHistoryRecord = (record) => ({
  id: String(record.historyId),
  date: formatDate(record.actionDate || record.createdAt),
  startDate: formatDate(record.blockStartDate || record.actionDate),
  endDate: formatDate(record.blockEndDate),
  vendor: record.vendorName || record.businessName || record.vendorId,
  businessName: record.businessName || '',
  action: record.actionType === 'BLOCKED' ? 'Blocked' : 'Unblocked',
  reason: record.reason || '',
  internalNotes: record.internalNotes || '',
  by: record.adminName || 'Admin',
  actionsThisMonth: formatAmount(record.payoutAmount),
  month: record.month || '',
  year: record.year || ''
});

const mapBlockReason = (reason) => reason.toUpperCase().replace(/ /g, '_').replace('PAYMENT_DISPUTE', 'PAYMENTS_DISPUTE');

const mapBlockDuration = (duration) => ({
  '24 Hours': 'HOURS_24',
  '7 Days': 'DAYS_7',
  '30 Days': 'DAYS_30',
  '90 Days': 'DAYS_90',
  '1 Year': 'YEAR',
  Permanent: 'UNTIL_FURTHER_NOTICE'
}[duration]);

export const BlockUnblockVendor = () => {
  const [vendors, setVendors] = useState(vendorData.vendors);
  const [dashboard, setDashboard] = useState(null);
  const [selectedVendorId, setSelectedVendorId] = useState(vendorData.vendors[0]?.id || 'VND-1001');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('All'); // 'All' | 'Active' | 'Blocked'
  const [history, setHistory] = useState([]);
  const [currentView, setCurrentView] = useState('vendors'); // 'vendors' | 'history'
  
  // Toast notification state
  const [toast, setToast] = useState(null);

  // Modal State
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: 'block', // 'block' | 'unblock'
    vendor: null,
    details: {}
  });

  // Calculate filtered vendors based on status tab & search term
  const filteredVendors = useMemo(() => {
    return vendors.filter((vendor) => {
      // Filter by status tab
      if (filterTab === 'Active' && vendor.status !== 'Active') return false;
      if (filterTab === 'Blocked' && vendor.status !== 'Blocked') return false;

      // Filter by search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const matchesName = vendor.name.toLowerCase().includes(query);
        const matchesId = vendor.id.toLowerCase().includes(query);
        const matchesCity = vendor.city.toLowerCase().includes(query);
        return matchesName || matchesId || matchesCity;
      }

      return true;
    });
  }, [vendors, filterTab, searchTerm]);

  // Overall counts for filter tabs & top stat cards
  const counts = useMemo(() => {
    const all = dashboard?.totalVendors ?? vendors.length;
    const active = dashboard?.activeVendors ?? vendors.filter((v) => v.status === 'Active').length;
    const blocked = dashboard?.currentlyBlocked ?? vendors.filter((v) => v.status === 'Blocked').length;
    return { all, active, blocked };
  }, [dashboard, vendors]);

  // Currently selected vendor object
  const selectedVendor = useMemo(() => {
    return vendors.find((v) => v.id === selectedVendorId) || vendors[0] || null;
  }, [vendors, selectedVendorId]);

  // Show Toast helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const refreshVendorData = useCallback(async () => {
    const [vendorRecords, historyRecords, dashboardData] = await Promise.all([
      getVendors(),
      getVendorHistory(),
      getVendorDashboard()
    ]);
    const mappedVendors = vendorRecords.map(mapVendor);
    setVendors(mappedVendors);
    setSelectedVendorId((currentId) => (
      mappedVendors.some((vendor) => vendor.id === currentId)
        ? currentId
        : mappedVendors[0]?.id || null
    ));
    setHistory(historyRecords.map(mapHistoryRecord));
    setDashboard(dashboardData);
  }, []);

  useEffect(() => {
    Promise.resolve().then(refreshVendorData).catch((error) => {
      console.error('Unable to load vendor management data.', error);
      showToast('Unable to load vendor data from the server.', 'error');
    });
  }, [refreshVendorData, showToast]);

  // Dynamic count of actions taken in the current month
  const actionsThisMonth = useMemo(() => {
    if (dashboard) return dashboard.actionsThisMonth || 0;
    if (!history.length) return vendorData.summary?.actionsThisMonth || 1;

    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    const currentMonthActions = history.filter((item) => {
      if (!item.date) return false;
      const parsedDate = new Date(item.date);
      if (!isNaN(parsedDate.getTime())) {
        return (
          parsedDate.getMonth() === curMonth &&
          parsedDate.getFullYear() === curYear
        );
      }
      return false;
    });

    return currentMonthActions.length;
  }, [dashboard, history]);

  // Update vendor notes & reason while blocked
  const handleUpdateNotes = ({ vendorId, reason, duration, internalNote }) => {
    setVendors((prev) =>
      prev.map((v) => {
        if (v.id === vendorId) {
          return {
            ...v,
            blockedReason: reason,
            blockedDuration: duration,
            blockedNote: internalNote
          };
        }
        return v;
      })
    );
    showToast('Notes updated for this view only; the server does not provide a notes-edit endpoint.', 'error');
  };

  // Trigger Block Confirmation Modal
  const initiateBlockVendor = (blockData) => {
    const targetVendor = vendors.find((v) => v.id === blockData.vendorId);
    setModalState({
      isOpen: true,
      type: 'block',
      vendor: targetVendor,
      details: blockData
    });
  };

  // Confirm Block Action - Only executes when email is sent
  const handleConfirmBlock = async () => {
    const { vendor, details } = modalState;
    if (!vendor) return;

    if (!details.emailVendor || !vendor.email) {
      showToast('Cannot block vendor: Email notification is required.', 'error');
      return;
    }

    if (!vendor.apiCategory || !mapBlockDuration(details.duration) || !Number.isInteger(ADMIN_ID) || ADMIN_ID <= 0) {
      showToast('Vendor category, block duration, or admin ID is invalid.', 'error');
      return;
    }

    try {
      await blockVendor({
        vendorId: vendor.vendorId || vendor.id,
        category: vendor.apiCategory,
        adminId: ADMIN_ID,
        reason: mapBlockReason(details.reason),
        duration: mapBlockDuration(details.duration),
        internalNotes: details.internalNote,
        hideListings: details.hideListings,
        stopNewBooking: details.stopBookings,
        holdPendingPayouts: details.holdPayouts,
        sendEmails: details.emailVendor
      });
      setModalState({ isOpen: false, type: 'block', vendor: null, details: {} });
      try {
        await refreshVendorData();
        showToast(`"${vendor.name}" has been blocked.`);
      } catch (error) {
        console.error('Vendor was blocked, but vendor data could not be refreshed.', error);
        showToast(`"${vendor.name}" was blocked, but the latest vendor data could not be loaded.`, 'error');
      }
    } catch (error) {
      console.error('Unable to block vendor.', error);
      showToast(error.response?.data?.message || 'Unable to block vendor.', 'error');
    }
  };

  // Trigger Unblock Confirmation Modal (allowed before or at duration end)
  const initiateUnblockVendor = (unblockData) => {
    const targetVendor = vendors.find((v) => v.id === unblockData.vendorId);
    setModalState({
      isOpen: true,
      type: 'unblock',
      vendor: targetVendor,
      details: unblockData
    });
  };

  // Confirm Unblock Action - Only executes when email is sent, allows unblocking before duration end
  const handleConfirmUnblock = async () => {
    const { vendor, details } = modalState;
    if (!vendor) return;

    if (!details.emailVendor || !vendor.email) {
      showToast('Cannot unblock vendor: Email notification is required.', 'error');
      return;
    }

    if (!vendor.apiCategory || !Number.isInteger(ADMIN_ID) || ADMIN_ID <= 0) {
      showToast('Vendor category or admin ID is invalid.', 'error');
      return;
    }

    try {
      await unblockVendor({
        vendorId: vendor.vendorId || vendor.id,
        category: vendor.apiCategory,
        adminId: ADMIN_ID,
        reason: details.unblockNote,
        internalNotes: details.unblockNote,
        sendEmails: details.emailVendor
      });
      setModalState({ isOpen: false, type: 'unblock', vendor: null, details: {} });
      try {
        await refreshVendorData();
        showToast(`"${vendor.name}" unblocked successfully.`);
      } catch (error) {
        console.error('Vendor was unblocked, but vendor data could not be refreshed.', error);
        showToast(`"${vendor.name}" was unblocked, but the latest vendor data could not be loaded.`, 'error');
      }
    } catch (error) {
      console.error('Unable to unblock vendor.', error);
      showToast(error.response?.data?.message || 'Unable to unblock vendor.', 'error');
    }
  };

  return (
    <div className="bu-page-wrapper">
      <div className="bu-main-content">
        {currentView === 'history' ? (
          /* DEDICATED HISTORY PAGE VIEW */
          <HistoryPage
            history={history}
            vendors={vendors}
            onBack={() => setCurrentView('vendors')}
          />
        ) : (
          /* MAIN VENDORS MANAGEMENT VIEW */
          <>
            {/* Header and Breadcrumb */}
            <Breadcrumb />

            {/* Top 3 Stat Cards */}
            <StatCards
              totalVendors={counts.all}
              blockedVendors={counts.blocked}
              actionsThisMonth={actionsThisMonth}
            />

            {/* Main 2-Column Layout */}
            <div className="bu-layout-grid">
              {/* Left Column: Vendor List */}
              <div className="bu-left-column">
                <VendorList
                  vendors={filteredVendors}
                  selectedVendorId={selectedVendor?.id}
                  onSelectVendor={(id) => setSelectedVendorId(id)}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  filterTab={filterTab}
                  onFilterChange={setFilterTab}
                  counts={counts}
                  historyCount={history.length}
                  onOpenHistory={() => setCurrentView('history')}
                  showStatusFilters={true}
                  showStatusBadge={true}
                />
              </div>

              {/* Right Column: Selected Vendor Card with Details and Form */}
              <div className="bu-right-column">
                <div className="bu-card bu-vendor-workspace-card">
                  {/* Selected Vendor Profile Header & sub-metrics */}
                  <VendorDetails vendor={selectedVendor} history={history} />

                  {/* Block / Unblock Form */}
                  <BlockForm
                    key={selectedVendor?.id}
                    vendor={selectedVendor}
                    onBlockVendor={initiateBlockVendor}
                    onUnblockVendor={initiateUnblockVendor}
                    onUpdateNotes={handleUpdateNotes}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        vendor={modalState.vendor}
        details={modalState.details}
        onConfirm={modalState.type === 'block' ? handleConfirmBlock : handleConfirmUnblock}
        onCancel={() =>
          setModalState({ isOpen: false, type: 'block', vendor: null, details: {} })
        }
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`bu-toast-notification bu-toast-${toast.type}`}>
          <span className="bu-toast-icon">
            {toast.type === 'error' ? (
              <AlertCircleIcon size={18} color="#dc2626" />
            ) : (
              <CheckIcon size={18} color="#15803d" />
            )}
          </span>
          <span className="bu-toast-text">{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default BlockUnblockVendor;
