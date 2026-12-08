import React from 'react';
import '../style/Navbar.css';

const pages = [
    { label: 'Validity', page: 'validity', href: '#validity' },
    { label: 'Offer Analytics', page: 'analytics', href: '#offer-analytics' }
];

export default function Navbar({ activePage, onTabChange }) {
    return (
        <>
            <aside className="admin-sidebar" aria-label="Admin portal">
                <a className="sidebar-brand" href="#validity" aria-label="Cityspace admin portal">
                    <svg className="sidebar-brand__mark" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 19V9h5v10M10 19V4h5v15M17 19v-7h4v7M2 21h20" />
                    </svg>
                    <span>cityspace</span>
                </a>
                <p className="sidebar-eyebrow">ADMIN PORTAL</p>
                <nav className="sidebar-navigation" aria-label="Admin sections">
                    <span>Authentication &amp; Security</span>
                    <span>Vendor Onboarding</span>
                    <span>Dashboard</span>
                    <span>User Management</span>
                    <span>Vendor Management</span>
                    <span>Restaurant / Dining Management</span>
                    <span>Events Management</span>
                    <span>Activities Management</span>
                    <span>Turf / Sports Management</span>
                    <a href="#validity" aria-current="page">Offers &amp; Coupons</a>
                    <span>Booking Management</span>
                    <span>Payment Management</span>
                    <span>Location Management</span>
                    <span>Content Management</span>
                    <span>Reviews &amp; Ratings</span>
                    <span>Notifications</span>
                    <span>Reports &amp; Analytics</span>
                    <span>Admin Settings</span>
                    <span className="sidebar-logout">↪ &nbsp;Logout</span>
                </nav>
            </aside>

            <header className="top-navbar">
                <a className="location-brand" href="#validity" aria-label="Tamilnadu">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
                        <circle cx="12" cy="9" r="2.3" />
                    </svg>
                    <span>Tamilnadu</span>
                </a>
                <nav className="navbar-links" aria-label="Offers navigation">
                    {pages.map(item => (
                        item.href ? (
                            <a
                                key={item.label}
                                href={item.href}
                                className={activePage === item.page ? 'active' : ''}
                                aria-current={activePage === item.page ? 'page' : undefined}
                            >
                                {item.label}
                            </a>
                        ) : item.tab ? (
                            <button
                                type="button"
                                key={item.label}
                                className="navbar-link"
                                onClick={() => onTabChange(item.tab)}
                            >
                                {item.label}
                            </button>
                        ) : (
                            <span className="navbar-link navbar-link--static" key={item.label}>
                                {item.label}
                            </span>
                        )
                    ))}
                </nav>
                <span className="navbar-notification" aria-label="Notifications">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
                    </svg>
                </span>
                <label className="navbar-search">
                    <span className="visually-hidden">Search experiences</span>
                    <input type="search" placeholder="Search experiences" />
                </label>
                <span className="navbar-avatar" aria-label="User profile">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="8" r="3" />
                        <path d="M6 20a6 6 0 0 1 12 0" />
                    </svg>
                </span>
            </header>
        </>
    );
}
