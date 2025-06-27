import React, { useState } from 'react';
import './styles.css';

const Navbar = ({ darkMode, setDarkMode }) => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar">
      <h2 className="logo">💸 Lending DApp</h2>
      <div className="hamburger" onClick={() => setOpen(!open)}>
        ☰
      </div>

      <ul className={`nav-links ${open ? 'open' : ''}`}>
        <li><a href="#request">Request Loan</a></li>
        <li><a href="#active">Active Loans</a></li>
        <li><a href="#review">Repayment</a></li>
        <li><a href="#closure">Closure</a></li>
        <li>
          <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
            {darkMode ? '🌙' : '☀️'}
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
