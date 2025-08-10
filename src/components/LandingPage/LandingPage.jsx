import React from 'react';
import { Link } from 'react-router-dom';
import { FaUserShield, FaUsers } from 'react-icons/fa';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './LandingPage.css';

const LandingPage = () => {
  React.useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  return (
    <div className="landing-container">
      <div 
        className="landing-card"
        data-aos="zoom-in"
      >
        {/* Logo & Title */}
        <div className="mb-6">
          <img
            src="/src/images/logo.png"
            alt="Logo"
            className="landing-logo"
          />
          <h1 className="landing-title">
            Welcome to Tagsol CRM
          </h1>
          <p className="landing-subtitle">
            Choose your portal to continue
          </p>
        </div>

        {/* Login Cards */}
        <div className="login-cards">
          <Link
            to="/admin-login"
            className="login-card admin"
          >
            <FaUserShield className="login-icon" />
            <span className="login-text">Admin Login</span>
          </Link>

          <Link
            to="/employee-login"
            className="login-card employee"
          >
            <FaUsers className="login-icon" />
            <span className="login-text">Employee Login</span>
          </Link>
        </div>

        <p className="footer-text">
          © 2025 Tagsol Nova LLP | CRM Portal
        </p>
      </div>
    </div>
  );
};

export default LandingPage;
