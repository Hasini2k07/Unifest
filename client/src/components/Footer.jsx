import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="main-content" style={{ padding: '0 1.5rem' }}>
        <p>&copy; {new Date().getFullYear()} College Event Registration System. Built for CSE Internship Project.</p>
      </div>
    </footer>
  );
};

export default Footer;
