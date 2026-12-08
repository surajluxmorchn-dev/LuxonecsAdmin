import React from 'react';
import '../../src/Components/style/Pagination.css';

export const DEFAULT_ROWS_PER_PAGE = 10;

export default function Pagination({
    currentPage,
    totalItems,
    rowsPerPage,
    onPageChange
}) {
    const totalPages = Math.max(1, Math.ceil(totalItems / rowsPerPage));

    return (
        <nav className="pagination" aria-label="Table pagination">
            <div className="pagination-controls">
                <button
                    type="button"
                    className="pagination-button"
                    aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    <svg className="pagination-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                        <path
                            d="m12.5 4.5-5.5 5.5 5.5 5.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
                <span className="pagination-page" aria-live="polite">
                    Page {currentPage} of {totalPages}
                </span>
                <button
                    type="button"
                    className="pagination-button"
                    aria-label="Next page"
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    <svg className="pagination-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                        <path
                            d="m7.5 4.5 5.5 5.5-5.5 5.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>
        </nav>
    );
}
