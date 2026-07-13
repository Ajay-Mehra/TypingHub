import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Login from './Login';

import './LoginPage.css';

const LoginPage: React.FC = () => {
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
        {/* Center Section - All Cards */}
        <div className="admin-center-section">
          <h1 className="center-title">TypingHub Admin Access</h1>
          <p className="center-subtitle">Secure control center for platform management and operations</p>
          
          <div className="all-cards-grid">
            {/* Login Card */}
            <div className="admin-card" onClick={() => handleOpenModal('login')}>
              <div className="card-icon-circle">
                <span className="card-emoji">🔑</span>
              </div>
              <h3 className="card-title">Login</h3>
              <p className="card-desc">Access admin dashboard</p>
            </div>
            
            {/* Register Card */}
            <div className="admin-card" onClick={() => handleOpenModal('register')}>
              <div className="card-icon-circle">
                <span className="card-emoji">✨</span>
              </div>
              <h3 className="card-title">Register</h3>
              <p className="card-desc">Create admin account</p>
            </div>
            
            {/* Content Control Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">📝</span>
              </div>
              <h3 className="card-title">Content Control</h3>
              <p className="card-desc">Manage platform content</p>
            </div>
            
            {/* User Management Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">👥</span>
              </div>
              <h3 className="card-title">User Management</h3>
              <p className="card-desc">Handle user accounts</p>
            </div>
            
            {/* Analytics Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">📊</span>
              </div>
              <h3 className="card-title">Analytics</h3>
              <p className="card-desc">Monitor performance</p>
            </div>
            
            {/* Security Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">🔒</span>
              </div>
              <h3 className="card-title">Security</h3>
              <p className="card-desc">Ensure platform integrity</p>
            </div>
            
            {/* Reports Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">📈</span>
              </div>
              <h3 className="card-title">Reports</h3>
              <p className="card-desc">View detailed insights</p>
            </div>
            
            {/* Settings Card */}
            <div className="admin-card">
              <div className="card-icon-circle">
                <span className="card-emoji">⚙️</span>
              </div>
              <h3 className="card-title">Settings</h3>
              <p className="card-desc">Configure platform options</p>
            </div>
          </div>
          
          <div className="center-footer-message">
            <p>🛡️ <strong>Authorized Access Only</strong> — Secure admin portal for platform operations</p>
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