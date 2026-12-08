import 'react';
import './Footer.css';

export const Footer = ({ lastReviewed = '24 Oct 2026, 10:42 AM', reviewer = 'Priya Sharma' }) => {
  return (
    <footer className="doc-verification-footer">
      <div className="footer-left">
        <span>Last reviewed {lastReviewed} by {reviewer}</span>
      </div>
      <div className="footer-right">
        <span>All times in IST (UTC+05:30)</span>
      </div>
    </footer>
  );
};

export default Footer;
