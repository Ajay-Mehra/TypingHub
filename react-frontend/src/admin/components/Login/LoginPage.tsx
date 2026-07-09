import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Login from './Login';

import './LoginPage.css';
// Add FontAwesome for icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt } from '@fortawesome/free-solid-svg-icons';

// Dynamic greeting
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

const LoginPage: React.FC = () => {
  const [greeting, setGreeting] = useState(getGreeting());
  useEffect(() => {
    const interval = setInterval(() => setGreeting(getGreeting()), 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'login' | 'register'>('login');

  const handleOpenModal = (type: 'login' | 'register') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    // Don't navigate away - stay on admin page
  };

  return (
    <>
      <Helmet>
        <title>Admin Login - TypingHub</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
        <meta name="googlebot" content="noindex, nofollow" />
        <meta name="description" content="Admin access only" />
        <meta property="og:robots" content="noindex, nofollow" />
        <meta name="twitter:robots" content="noindex, nofollow" />
      </Helmet>
      <div className="admin-page">
        <div className="admin-container">
          {/* Branding Section */}
          <div className="admin-branding">
            <img 
              src="/images/Main_LOGO.webp" 
              alt="TypingHub Logo" 
              className="admin-logo"
              width={70}
              height={70}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = target.src.replace('.webp', '.png');
              }}
            />
            <h2 className="brand-title">{greeting}, Admin! <span className="greeting-emoji" role="img" aria-label="smile">😊</span></h2>
            <span className="brand-title-sub">TypingHub Admin</span>
          </div>
          {/* Info Alert */}
          <div className="admin-info-alert">
            <span role="img" aria-label="info">⚠️</span> For Admin Use Only – Only authorized personnel allowed
          </div>
          {/* Illustration/Icon */}
          <div className="admin-illustration">
            <FontAwesomeIcon icon={faShieldAlt} size="3x" className="admin-shield-icon" />
          </div>
          <div className="admin-header">
            <h1>Admin Panel</h1>
            <p>Welcome to the administration area</p>
          </div>
          <div className="admin-options">
            <div className="option-card">
              <h3>Login</h3>
              <p>Access your admin dashboard</p>
              <button 
                className="admin-btn login-btn"
                onClick={() => handleOpenModal('login')}
              >
                Login
              </button>
            </div>
            <div className="option-card">
              <h3>Register</h3>
              <p>Create a new admin account</p>
              <button 
                className="admin-btn register-btn"
                onClick={() => handleOpenModal('register')}
              >
                Register
              </button>
            </div>
          </div>
        </div>
        <Login 
          isOpen={isModalOpen} 
          onClose={handleClose}
          modalType={modalType}
        />
      </div>
    </>
  );
};

export default LoginPage; 