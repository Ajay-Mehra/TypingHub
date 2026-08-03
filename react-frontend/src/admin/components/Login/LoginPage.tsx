import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKey,
  faUserPlus,
  faGlobe,
  faKeyboard,
  faTrophy,
  faGraduationCap,
  faShoppingCart,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import Login from './Login';

import './LoginPage.css';

interface PortalCardItem {
  id: string;
  title: string;
  desc: string;
  icon: any;
  color: string;
  label: string;
  btnText: string;
  type: 'action' | 'link';
  path?: string;
}

const LoginPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'login' | 'register'>('login');

  const handleOpenModal = (type: 'login' | 'register') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  const portalCards: PortalCardItem[] = [
    { id: 'login', title: 'Login', desc: 'Access admin dashboard', icon: faKey, color: 'blue', label: 'Portal Access', btnText: 'Click to Enter', type: 'action' },
    { id: 'register', title: 'Register', desc: 'Create admin account', icon: faUserPlus, color: 'green', label: 'Portal Access', btnText: 'Apply for Access', type: 'action' },
    { id: 'live-test', title: 'Live Typing Test', desc: 'Start live exam simulation', icon: faGlobe, color: 'orange', label: 'Mock Exam', btnText: 'Start Live Test →', type: 'link', path: '/live-typing-test' },
    { id: 'typing-test', title: 'Standard Practice', desc: 'Custom practice typing test', icon: faKeyboard, color: 'purple', label: 'Practice Mode', btnText: 'Practice Typing →', type: 'link', path: '/typing-test' },
    { id: 'exam-wise', title: 'Exam Mocks', desc: 'Govt exam patterns simulation', icon: faTrophy, color: 'blue', label: 'Test Series', btnText: 'Start Exam Mock →', type: 'link', path: '/exam-wise-test' },
    { id: 'course', title: 'Typing Course', desc: 'Step-by-step typing lessons', icon: faGraduationCap, color: 'teal', label: 'Learning Path', btnText: 'Browse Courses →', type: 'link', path: '/typing-course' },
    { id: 'typegear', title: 'TypeGear Store', desc: 'Premium mechanical keyboards', icon: faShoppingCart, color: 'red', label: 'Store Link', btnText: 'Visit Store →', type: 'link', path: '/typegear' },
    { id: 'certificate', title: 'Verify Certificate', desc: 'Verify student validation codes', icon: faCheckCircle, color: 'orange', label: 'Compliance', btnText: 'Verify Code →', type: 'link', path: '/certificate-verification' }
  ];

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
        <div className="admin-center-section">
          {/* Header */}
          <div className="department-header">
            <div className="header-content">
              <h1 className="department-main-title">TypingHub Admin Access</h1>
              <p className="department-subtitle">Secure control center for platform management and operations</p>
            </div>
          </div>

          {/* Unified 4-Column Grid */}
          <div className="all-cards-grid">
            {portalCards.map((card) => {
              const isAction = card.type === 'action';
              const cardContent = (
                <>
                  <span className={`category-badge ${card.color}`}>{card.label}</span>
                  <div className={`category-icon-clean ${card.color}`}>
                    <FontAwesomeIcon icon={card.icon} />
                  </div>
                  <h3 className="category-title-clean">{card.title}</h3>
                  <p className="category-desc-clean">{card.desc}</p>
                  {isAction ? (
                    <button className={`category-btn ${card.color}`}>{card.btnText}</button>
                  ) : (
                    <span className={`category-btn ${card.color}`}>{card.btnText}</span>
                  )}
                </>
              );

              if (isAction) {
                return (
                  <div
                    key={card.id}
                    className={`category-card-clean ${card.color} action-card-trigger`}
                    onClick={() => handleOpenModal(card.id as 'login' | 'register')}
                  >
                    {cardContent}
                  </div>
                );
              }

              return (
                <a
                  key={card.id}
                  href={card.path || '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`category-card-clean ${card.color} link-card-trigger`}
                >
                  {cardContent}
                </a>
              );
            })}
          </div>

          {/* Footer */}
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