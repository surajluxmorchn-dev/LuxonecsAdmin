import React from 'react';
import '../style/Navbar.css';

const pages = [
    { label: 'Validity', page: 'validity', href: '#validity' },
    { label: 'Offer Analytics', page: 'analytics', href: '#offer-analytics' }
];

export default function Navbar({ activePage }) {
    return (
        <nav className="top-navbar" aria-label="Main navigation">
            <div className="navbar-links">
                {pages.map(item => (
                    <a
                        key={item.label}
                        href={item.href}
                        className={activePage === item.page ? 'active' : ''}
                        aria-current={activePage === item.page ? 'page' : undefined}
                    >
                        {item.label}
                    </a>
                ))}
            </div>
        </nav>
    );
}
