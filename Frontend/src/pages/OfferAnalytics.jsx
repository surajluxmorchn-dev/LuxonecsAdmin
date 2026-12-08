import React, { useState } from 'react';
import { analyticsMetrics, campaignPerformance } from '../data/offerAnalyticsData.js';
import Pagination, { DEFAULT_ROWS_PER_PAGE } from '../components/Pagination.jsx';
import '../style/Analytics.css';

const numberFormatter = new Intl.NumberFormat('en-IN');
const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});
const maxConversionRate = Math.max(
    ...campaignPerformance.map(campaign => Number.parseFloat(campaign.conversion) || 0)
);

export default function OfferAnalytics() {
    const [selectedMetric, setSelectedMetric] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = DEFAULT_ROWS_PER_PAGE;
    const totalPages = Math.max(1, Math.ceil(campaignPerformance.length / rowsPerPage));
    const page = Math.min(currentPage, totalPages);
    const paginatedCampaigns = campaignPerformance.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    function toggleMetric(label) {
        setSelectedMetric(current => current === label ? null : label);
    }

    function handleMetricKeyDown(event, label) {
        if (event.repeat) {
            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleMetric(label);
        }
    }

    return (
        <section className="analytics" id="offer-analytics" aria-labelledby="analytics-title">
            <header className="analytics-header">
                <h2 id="analytics-title">Offer Analytics</h2>
                <p>Overview of all active and past campaigns</p>
            </header>

            <div className="analytics-metrics">
                {analyticsMetrics.map(metric => (
                    <article
                        className={`metric-card${selectedMetric === metric.label ? ' selected' : ''}`}
                        key={metric.label}
                        role="button"
                        tabIndex={0}
                        aria-pressed={selectedMetric === metric.label}
                        onClick={() => toggleMetric(metric.label)}
                        onKeyDown={event => handleMetricKeyDown(event, metric.label)}
                    >
                        <h3>{metric.label}</h3>
                        <strong className="metric-value">{numberFormatter.format(metric.value)}</strong>
                        <div className="metric-change">
                            <svg
                                className="metric-arrow"
                                viewBox="0 0 16 16"
                                aria-hidden="true"
                                focusable="false"
                            >
                                <path d="M8 13V3m-4 4 4-4 4 4" />
                            </svg>
                            <span className="metric-percent">{metric.change}</span>
                            <span>vs last month</span>
                        </div>
                    </article>
                ))}
            </div>

            <h2 className="campaign-heading">Campaign Performance</h2>
            <div className="analytics-table-wrap">
                <table className="analytics-table">
                    <thead>
                        <tr>
                            <th scope="col">Campaign</th>
                            <th scope="col">Type</th>
                            <th scope="col">Redemptions</th>
                            <th scope="col">Discount</th>
                            <th scope="col">Conversion</th>
                            <th scope="col">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedCampaigns.map((campaign, index) => (
                            <tr
                                key={`${page}-${rowsPerPage}-${campaign.name}`}
                                className="pagination-row"
                                style={{ animationDelay: `${index * 35}ms` }}
                            >
                                <td className="campaign-name">{campaign.name}</td>
                                <td className={`analytics-type ${campaign.type === 'Flat Amount' ? 'flat-amount' : 'percentage'}`}>
                                    {campaign.type}
                                </td>
                                <td>{numberFormatter.format(campaign.redemptions)}</td>
                                <td>{currencyFormatter.format(campaign.discount)}</td>
                                <td>
                                    <div className="analytics-conversion">
                                        <span className="conversion-bar" aria-hidden="true">
                                            <span
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        (Number.parseFloat(campaign.conversion) / maxConversionRate) * 100
                                                    )}%`,
                                                    animationDelay: `${index * 90}ms`
                                                }}
                                            />
                                        </span>
                                        <span>{campaign.conversion}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className={`analytics-status ${campaign.status.toLowerCase()}`}>
                                        {campaign.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination
                currentPage={page}
                totalItems={campaignPerformance.length}
                rowsPerPage={rowsPerPage}
                onPageChange={setCurrentPage}
            />
        </section>
    );
}