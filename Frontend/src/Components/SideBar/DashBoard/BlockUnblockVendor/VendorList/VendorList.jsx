import './VendorList.css';
import { SearchIcon, CloseIcon, HistoryIcon } from '../icons/Icons';

export const VendorList = ({
  vendors,
  selectedVendorId,
  onSelectVendor,
  searchTerm,
  onSearchChange,
  filterTab,
  onFilterChange,
  onOpenHistory,
  showStatusFilters = true,
  showStatusBadge = false,
  getVendorClassName
}) => {
  return (
    <div className="bu-vendor-list-panel">
      {/* Search Input */}
      <div className="bu-search-wrapper">
        <span className="bu-search-icon">
          <SearchIcon size={16} color="#94a3b8" />
        </span>
        <input
          type="text"
          className="bu-search-input"
          placeholder="Search vendor name or ID"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchTerm && (
          <button
            type="button"
            className="bu-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <CloseIcon size={14} color="#64748b" />
          </button>
        )}
      </div>

      {/* Filter Tabs & History Button */}
      {showStatusFilters && (
        <div className="bu-filter-tabs">
          <button
            type="button"
            className={`bu-filter-tab ${filterTab === 'All' ? 'active' : ''}`}
            onClick={() => onFilterChange('All')}
          >
            All
          </button>
          <button
            type="button"
            className={`bu-filter-tab ${filterTab === 'Active' ? 'active' : ''}`}
            onClick={() => onFilterChange('Active')}
          >
            Active
          </button>
          <button
            type="button"
            className={`bu-filter-tab ${filterTab === 'Blocked' ? 'active' : ''}`}
            onClick={() => onFilterChange('Blocked')}
          >
            Blocked
          </button>
          {onOpenHistory && (
            <button
              type="button"
              className="bu-filter-tab bu-history-tab-btn"
              onClick={onOpenHistory}
              title="View History Page"
            >
              <HistoryIcon size={13} />
              History
            </button>
          )}
        </div>
      )}

      {/* Vendor Cards List */}
      <div className="bu-vendor-items-container">
        {vendors.length === 0 ? (
          <div className="bu-no-vendors-found">
            <p>No vendors found matching your criteria</p>
          </div>
        ) : (
          vendors.map((vendor) => {
            const isSelected = vendor.id === selectedVendorId;
            const isBlocked = vendor.status === 'Blocked';
            const customClass = getVendorClassName ? getVendorClassName(vendor) : '';

            return (
              <div
                key={vendor.id}
                className={`bu-vendor-item ${isSelected ? 'selected' : ''} ${customClass}`.trim()}
                onClick={() => onSelectVendor(vendor.id)}
              >
                {/* Avatar Badge */}
                <div className={`bu-vendor-avatar ${isBlocked ? 'blocked' : 'active'}`}>
                  {vendor.initials}
                </div>

                {/* Vendor Info */}
                <div className="bu-vendor-info">
                  <div className="bu-vendor-name">{vendor.name}</div>
                  <div className="bu-vendor-meta">
                    {vendor.vendorId || vendor.id} · {vendor.category} · {vendor.city}
                  </div>
                </div>

                {/* Status Badge */}
                {showStatusBadge && (
                  <div className={`bu-status-badge ${isBlocked ? 'blocked' : 'active'}`}>
                    {vendor.status}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default VendorList;
