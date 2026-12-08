import { useState, useRef, useEffect } from 'react';
import './FilterBar.css';
import { ChevronDownIcon, CalendarIcon } from '../icons/Icons';

export default function FilterBar({
  period,
  onPeriodChange,
  selectedYear = '2026',
  onYearChange,
  years = ['2026', '2025', '2024', '2023', '2022'],
  category,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  onClearSearch,
  periods = ['7 days', '30 days', '90 days', 'Year'],
  categories = [
    'All',
    'Events',
    'Play',
    'Activity',
    'Dining',
    'Store'
  ]
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPeriods = periods.filter((p) =>
    p.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectPeriod = (p) => {
    onPeriodChange(p);
    setSearchTerm('');
    setIsOpen(false);
  };

  return (
    <section className="vp-filters-bar">
      {/* Period search & select */}
      <div className="vp-filter-group vp-period-search-group" ref={dropdownRef}>
        <label htmlFor="vp-period-input" className="vp-filter-label">Period</label>
        <div className="vp-search-wrapper">
          <input
            id="vp-period-input"
            type="text"
            className="vp-search-input vp-period-search-input"
            placeholder={period}
            value={isOpen ? searchTerm : period}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filteredPeriods.length > 0) {
                handleSelectPeriod(filteredPeriods[0]);
              } else if (e.key === 'Escape') {
                setIsOpen(false);
                setSearchTerm('');
              }
            }}
            autoComplete="off"
          />
          <span
            className="vp-select-chevron"
            style={{ cursor: 'pointer' }}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <ChevronDownIcon size={12} color="#4a5568" />
          </span>

          {isOpen && (
            <ul className="vp-period-dropdown">
              {filteredPeriods.length > 0 ? (
                filteredPeriods.map((p) => (
                  <li
                    key={p}
                    className={`vp-period-option ${period === p ? 'selected' : ''}`}
                    onClick={() => handleSelectPeriod(p)}
                  >
                    {p}
                  </li>
                ))
              ) : (
                <li className="vp-period-no-match">No period found</li>
              )}
            </ul>
          )}
        </div>
      </div>

      {/* Year selector with calendar symbol (visible when 'Year' is selected) */}
      {(period === 'Year' || period === 'This year') && (
        <div className="vp-filter-group vp-year-group">
          <label htmlFor="vp-year-select" className="vp-filter-label">Year</label>
          <div className="vp-select-wrapper vp-year-wrapper">
            <span className="vp-year-calendar-icon">
              <CalendarIcon size={14} color="#1b4332" />
            </span>
            <select
              id="vp-year-select"
              className="vp-category-select vp-year-select"
              value={selectedYear}
              onChange={(e) => onYearChange && onYearChange(e.target.value)}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <span className="vp-select-chevron">
              <ChevronDownIcon size={12} color="#4a5568" />
            </span>
          </div>
        </div>
      )}

      {/* Category dropdown */}
      <div className="vp-filter-group">
        <label htmlFor="vp-category-select" className="vp-filter-label">Category</label>
        <div className="vp-select-wrapper">
          <select
            id="vp-category-select"
            className="vp-category-select"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <span className="vp-select-chevron">
            <ChevronDownIcon size={12} color="#4a5568" />
          </span>
        </div>
      </div>

      {/* Search vendor input */}
      <div className="vp-filter-group vp-search-group">
        <label htmlFor="vp-search-input" className="vp-filter-label">Search vendor</label>
        <div className="vp-search-wrapper">
          <input
            id="vp-search-input"
            type="text"
            className="vp-search-input"
            placeholder="Vendor name"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="vp-search-clear"
              onClick={onClearSearch}
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
