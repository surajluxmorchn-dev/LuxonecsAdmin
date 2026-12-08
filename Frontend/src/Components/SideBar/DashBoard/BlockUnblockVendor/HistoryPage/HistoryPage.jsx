import { useState, useMemo, useCallback } from 'react';
import './HistoryPage.css';
import { SearchIcon, CloseIcon, ChevronRightIcon, CalendarIcon } from '../icons/Icons';

const monthOptions = [
  'All', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const yearOptions = ['2026', '2025', '2024'];

const normalizeSearch = (value) => String(value || '')
  .toLowerCase()
  .replace(/_/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const parseDateInfo = (dateStr) => {
  if (!dateStr) return { month: '', year: '' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { month: '', year: '' };
  return {
    month: d.toLocaleDateString('en-GB', { month: 'long' }),
    year: d.getFullYear().toString()
  };
};

export const HistoryPage = ({ history, vendors = [], onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('All'); // 'All' | 'Monthly Report'

  // Monthly Report Reference State
  const [reportMonth, setReportMonth] = useState(() => (
    new Date().toLocaleDateString('en-US', { month: 'long' })
  ));
  const [reportYear, setReportYear] = useState(() => (
    String(new Date().getFullYear())
  ));
  const [reportSearch, setReportSearch] = useState('');
  const [activeReportFilter, setActiveReportFilter] = useState(() => ({
    month: new Date().toLocaleDateString('en-US', { month: 'long' }),
    year: String(new Date().getFullYear())
  }));

  const totalCount = history.length;

  const getVendorActionsThisMonth = useCallback((item) => {
    if (item.actionsThisMonth) return item.actionsThisMonth;
    const match = vendors.find(
      (v) => v.name?.toLowerCase() === item.vendor?.toLowerCase()
    );
    return match?.actionsThisMonth || match?.pendingPayout || '—';
  }, [vendors]);

  // Filter history for All (shows all monthly data in full)
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      if (searchTerm.trim()) {
        const q = normalizeSearch(searchTerm);
        const amt = getVendorActionsThisMonth(item);
        const date = item.date || item.startDate;
        const parsedDateInfo = parseDateInfo(date);
        const dateInfo = {
          month: item.month || parsedDateInfo.month,
          year: String(item.year || parsedDateInfo.year)
        };
        const matches = (value) => normalizeSearch(value).includes(q);
        return matches(item.vendor) ||
          matches(item.businessName) ||
          matches(item.reason) ||
          matches(item.internalNotes) ||
          matches(item.date) ||
          matches(item.startDate) ||
          matches(item.endDate) ||
          matches(dateInfo.month) ||
          matches(`${dateInfo.month} ${dateInfo.year}`) ||
          matches(item.by) ||
          matches(amt);
      }

      return true;
    });
  }, [history, searchTerm, getVendorActionsThisMonth]);

  // Filter history for Monthly Report
  const monthlyReportRecords = useMemo(() => {
    const query = normalizeSearch(reportSearch);
    const searchedMonth = monthOptions.find((month) =>
      month !== 'All' && normalizeSearch(month) === query
    );
    return history.filter((item) => {
      const parsedDateInfo = parseDateInfo(item.startDate || item.date);
      const dateInfo = {
        month: item.month || parsedDateInfo.month,
        year: String(item.year || parsedDateInfo.year)
      };
      const matchesMonth =
        searchedMonth
          ? dateInfo.month === searchedMonth
          : (
            !activeReportFilter.month ||
            activeReportFilter.month === 'All' ||
            dateInfo.month === activeReportFilter.month
          );
      const matchesYear = !activeReportFilter.year || dateInfo.year === activeReportFilter.year;

      if (!matchesMonth || !matchesYear) return false;

      if (query) {
        const amt = getVendorActionsThisMonth(item);
        const matches = (value) => normalizeSearch(value).includes(query);
        return matches(item.vendor) ||
          matches(item.businessName) ||
          matches(item.reason) ||
          matches(item.internalNotes) ||
          matches(item.date) ||
          matches(item.startDate) ||
          matches(item.endDate) ||
          matches(`${dateInfo.month} ${dateInfo.year}`) ||
          matches(amt);
      }

      return true;
    });
  }, [history, activeReportFilter, reportSearch, getVendorActionsThisMonth]);

  return (
    <div className="bu-history-page-wrapper">
      {/* Top Breadcrumb & Back Row */}
      <div className="bu-hp-header-section">
        <div className="bu-breadcrumb">
          <span className="bu-breadcrumb-parent" onClick={onBack}>
            Vendor Management
          </span>
          <ChevronRightIcon size={12} color="#94a3b8" className="bu-breadcrumb-arrow" />
          <span className="bu-breadcrumb-parent" onClick={onBack}>
            Block / Unblock Vendor
          </span>
          <ChevronRightIcon size={12} color="#94a3b8" className="bu-breadcrumb-arrow" />
          <span className="bu-breadcrumb-current">History</span>
        </div>

        <div className="bu-hp-title-row">
          <div>
            <h1 className="bu-page-title">Vendor Action History</h1>
            <p className="bu-page-subtitle">
              Audit logs of all block and unblock actions performed on vendors.
            </p>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bu-hp-table-card">
        {/* Navigation Tabs Bar: All, Monthly Report & Cancel Button */}
        <div className="bu-hp-tab-bar">
          <div className="bu-hp-tab-group">
            <button
              type="button"
              className={`bu-hp-tab-btn ${actionFilter === 'All' ? 'active' : ''}`}
              onClick={() => setActionFilter('All')}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              className={`bu-hp-tab-btn ${actionFilter === 'Monthly Report' ? 'active' : ''}`}
              onClick={() => setActionFilter('Monthly Report')}
            >
              Monthly Report
            </button>
          </div>

          {onBack && (
            <button
              type="button"
              className="bu-hp-close-btn"
              onClick={onBack}
              title="Cancel and go back"
              aria-label="Cancel"
            >
              <CloseIcon size={18} />
            </button>
          )}
        </div>

        {actionFilter === 'Monthly Report' ? (
          <div className="bu-monthly-report-view">
            {/* Reference Filter Card */}
            <div className="bu-monthly-report-card">
              <div className="bu-monthly-search-wrapper">
                <span className="bu-monthly-search-icon">
                  <SearchIcon size={16} color="#94a3b8" />
                </span>
                <input
                  type="text"
                  className="bu-monthly-search-input"
                  placeholder="Search month, vendor name or reason"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                />
              </div>

              <div className="bu-monthly-dropdowns-row">
                <div className="bu-monthly-field">
                  <label className="bu-monthly-label" htmlFor="bu-month-select">Month</label>
                  <select
                    id="bu-month-select"
                    className="bu-monthly-select"
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                  >
                    {monthOptions.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="bu-monthly-field">
                  <label className="bu-monthly-label" htmlFor="bu-year-select">Year</label>
                  <select
                    id="bu-year-select"
                    className="bu-monthly-select"
                    value={reportYear}
                    onChange={(e) => setReportYear(e.target.value)}
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="bu-view-report-btn"
                onClick={() => setActiveReportFilter({ month: reportMonth, year: reportYear })}
              >
                <CalendarIcon size={16} color="#ffffff" />
                View report
              </button>
            </div>

            <hr className="bu-monthly-divider" />

            {/* Monthly Report Results */}
            <div className="bu-monthly-results-header">
              <div className="bu-monthly-results-title">
                {activeReportFilter.month} {activeReportFilter.year} Report
              </div>
            </div>

            <div className="bu-table-responsive">
              <table className="bu-history-table bu-hp-table bu-monthly-table">
                <thead>
                  <tr>
                    <th className="bu-col-month">Month</th>
                    <th className="bu-col-date">Date</th>
                    <th className="bu-col-vendor">Vendor Name</th>
                    <th className="bu-col-amt">Action of this month</th>
                    <th className="bu-col-action">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReportRecords.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="bu-table-empty">
                        No records found for {activeReportFilter.month} {activeReportFilter.year}.
                      </td>
                    </tr>
                  ) : (
                    monthlyReportRecords.map((item) => {
                      const isBlocked = item.action.toLowerCase() === 'blocked';
                      const date = item.date || item.startDate;
                      const dateInfo = parseDateInfo(date);
                      const month = dateInfo.month || activeReportFilter.month;
                      const actionsThisMonth = getVendorActionsThisMonth(item);

                      return (
                        <tr key={item.id} className="bu-history-row">
                          <td className="bu-cell-month">{month}</td>
                          <td className="bu-cell-date">{date}</td>
                          <td className="bu-cell-vendor">
                            <span>{item.vendor}</span>
                            {item.businessName && item.businessName.toLowerCase() !== item.vendor?.toLowerCase() && (
                              <small className="bu-cell-business-name">{item.businessName}</small>
                            )}
                          </td>
                          <td className="bu-cell-amt">{actionsThisMonth}</td>
                          <td className="bu-cell-action">
                            <span className={`bu-history-badge ${isBlocked ? 'blocked' : 'unblocked'}`}>
                              {item.action}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Full Monthly Data View for 'All' */
          <>
            {/* Search Row below tabs */}
            <div className="bu-hp-search-row">
              <div className="bu-search-wrapper bu-hp-search">
                <span className="bu-search-icon">
                  <SearchIcon size={16} color="#94a3b8" />
                </span>
                <input
                  type="text"
                  className="bu-search-input"
                  placeholder="Search month, vendor name or reason"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="bu-search-clear"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                  >
                    <CloseIcon size={14} color="#64748b" />
                  </button>
                )}
              </div>
            </div>

            {/* Monthly Report Data Table for All */}
            <div className="bu-table-responsive">
              <table className="bu-history-table bu-hp-table bu-monthly-table">
                <thead>
                  <tr>
                    <th className="bu-col-month">Month</th>
                    <th className="bu-col-date">Date</th>
                    <th className="bu-col-vendor">Vendor Name</th>
                    <th className="bu-col-amt">Action of this month</th>
                    <th className="bu-col-action">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="bu-table-empty">
                        No monthly records found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((item) => {
                      const isBlocked = item.action.toLowerCase() === 'blocked';
                      const date = item.date || item.startDate;
                      const dateInfo = parseDateInfo(date);
                      const month = dateInfo.month || '—';
                      const actionsThisMonth = getVendorActionsThisMonth(item);

                      return (
                        <tr key={item.id} className="bu-history-row">
                          <td className="bu-cell-month">{month}</td>
                          <td className="bu-cell-date">{date}</td>
                          <td className="bu-cell-vendor">
                            <span>{item.vendor}</span>
                            {item.businessName && item.businessName.toLowerCase() !== item.vendor?.toLowerCase() && (
                              <small className="bu-cell-business-name">{item.businessName}</small>
                            )}
                          </td>
                          <td className="bu-cell-amt">{actionsThisMonth}</td>
                          <td className="bu-cell-action">
                            <span className={`bu-history-badge ${isBlocked ? 'blocked' : 'unblocked'}`}>
                              {item.action}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
