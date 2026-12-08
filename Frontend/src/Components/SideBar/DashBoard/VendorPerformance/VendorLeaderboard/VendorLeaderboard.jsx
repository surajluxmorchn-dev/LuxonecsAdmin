import { useState } from 'react';
import './VendorLeaderboard.css';

const PAGE_SIZE = 10;

export default function VendorLeaderboard({
  vendors = [],
  selectedVendor,
  onSelectVendor,
  currentPage = 1,
  onPageChange
}) {
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('desc');

  const handleSort = (field) => {
    if (sortField === field) {
      if (sortDirection === 'desc') {
        setSortDirection('asc');
      } else {
        setSortField(null);
        setSortDirection('desc');
      }
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedVendors = [...vendors].sort((a, b) => {
    if (!sortField) return 0;
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'earnings') {
      aVal = a.earningsRaw || 0;
      bVal = b.earningsRaw || 0;
    }

    if (typeof aVal === 'string') {
      return sortDirection === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }

    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });
  const pageCount = Math.max(1, Math.ceil(sortedVendors.length / PAGE_SIZE));
  const page = Math.min(currentPage, pageCount);
  const firstItemIndex = (page - 1) * PAGE_SIZE;
  const visibleVendors = sortedVendors.slice(firstItemIndex, firstItemIndex + PAGE_SIZE);

  return (
    <div className="vp-leaderboard-card">
      <div className="vp-leaderboard-header">
        <h3 className="vp-leaderboard-title">Vendor leaderboard</h3>
        <span className="vp-leaderboard-hint">Click a row to see that vendor in the chart.</span>
      </div>

      <div className="vp-table-responsive">
        <table className="vp-table">
          <thead>
            <tr>
              <th className="vp-th-vendor" onClick={() => handleSort('name')}>
                <div className="vp-th-inner">Vendor</div>
              </th>
              <th className="vp-th-rating" onClick={() => handleSort('rating')}>
                <div className="vp-th-inner">Rating</div>
              </th>
              <th className="vp-th-bookings" onClick={() => handleSort('bookings')}>
                <div className="vp-th-inner">Bookings</div>
              </th>
              <th className="vp-th-fulfillment" onClick={() => handleSort('fulfillmentRate')}>
                <div className="vp-th-inner">Fulfillment</div>
              </th>
              <th className="vp-th-cancelled" onClick={() => handleSort('cancelledRate')}>
                <div className="vp-th-inner">Cancelled</div>
              </th>
              <th className="vp-th-earnings" onClick={() => handleSort('earnings')}>
                <div className="vp-th-inner">Earnings</div>
              </th>
              <th className="vp-th-status">
                <div className="vp-th-inner">Status</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedVendors.length === 0 ? (
              <tr>
                <td colSpan="7" className="vp-empty-cell">
                  No vendors found matching your criteria.
                </td>
              </tr>
            ) : (
              visibleVendors.map((vendor) => {
                const isSelected = selectedVendor?.id === vendor.id;
                return (
                  <tr
                    key={vendor.id}
                    className={`vp-table-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => onSelectVendor(vendor)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        onSelectVendor(vendor);
                      }
                    }}
                  >
                    {/* Vendor name & category */}
                    <td className="vp-td-vendor">
                      <div className="vp-vendor-cell">
                        {isSelected && <span className="vp-selected-indicator" />}
                        <div className="vp-vendor-name">{vendor.name}</div>
                        <div className="vp-vendor-cat">{vendor.category}</div>
                      </div>
                    </td>

                    {/* Rating & reviews */}
                    <td className="vp-td-rating">
                      <div className="vp-rating-cell">
                        <div className="vp-rating-stars">
                          <span className="vp-cell-star">★</span> {vendor.rating.toFixed(1)}
                        </div>
                        <div className="vp-reviews-sub">{vendor.reviewsCount} reviews</div>
                      </div>
                    </td>

                    {/* Bookings */}
                    <td className="vp-td-bookings">
                      <span className="vp-cell-text">{vendor.bookings}</span>
                    </td>

                    {/* Fulfillment */}
                    <td className="vp-td-fulfillment">
                      <span className="vp-cell-text">{vendor.fulfillmentRate.toFixed(1)}%</span>
                    </td>

                    {/* Cancelled */}
                    <td className="vp-td-cancelled">
                      <span className="vp-cell-text">{vendor.cancelledRate.toFixed(1)}%</span>
                    </td>

                    {/* Earnings & Monthly Improvement */}
                    <td className="vp-td-earnings">
                      <div className="vp-earnings-cell">
                        <span className="vp-cell-text vp-earnings-text">{vendor.earnings}</span>
                        {vendor.momGrowth !== undefined && (
                          <div className={`vp-mom-badge ${vendor.momGrowth >= 0 ? 'positive' : 'negative'}`}>
                            <span className="vp-mom-arrow">{vendor.momGrowth >= 0 ? '▲' : '▼'}</span>
                            <span>{Math.abs(vendor.momGrowth).toFixed(1)}% vs last mo</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="vp-td-status">
                      <span className="vp-status-text">{vendor.status}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {sortedVendors.length > 0 && (
        <div className="vp-pagination">
          <span className="vp-pagination-count">
            Showing {firstItemIndex + 1}-{Math.min(firstItemIndex + PAGE_SIZE, sortedVendors.length)} of {sortedVendors.length}
          </span>
          <div className="vp-pagination-controls">
            <button
              type="button"
              className="vp-pagination-button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
            >
              &larr;
            </button>
            <span className="vp-pagination-page">Page {page} of {pageCount}</span>
            <button
              type="button"
              className="vp-pagination-button"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() => onPageChange(Math.min(pageCount, page + 1))}
            >
              &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
