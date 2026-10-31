import React, { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAward,
  faChevronDown,
  faChevronRight,
  faFileAlt,
  faGlobe,
  faGraduationCap,
  faKeyboard,
  faSearch,
  faShieldAlt,
  faSignOutAlt,
  faTrain,
  faUser
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { useDashboardPath } from './DashboardLink';
import './CourseStoreHeader.css';

export const COURSE_CATEGORIES = [
  { id: 'all', name: 'All Courses', icon: faGlobe },
  { id: 'Complete', name: 'Complete Course', icon: faKeyboard },
  { id: 'SSC', name: 'SSC Exams', icon: faFileAlt },
  { id: 'Railway', name: 'Railway NTPC', icon: faTrain },
  { id: 'Court', name: 'High Court', icon: faAward },
  { id: 'Police', name: 'Police Exams', icon: faShieldAlt },
];

export type AccountAction = { label: string; description?: string; icon: IconDefinition; onSelect: () => void };

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
  accountActions?: AccountAction[];
  certificateReady?: boolean;
  onCertificateClick?: () => void;
}

export default function CourseStoreHeader({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onSignIn,
  onSignOut,
  accountActions,
  certificateReady = false,
  onCertificateClick
}: Props) {
  const { user, logout } = useAuth();
  const { purchasedCourses } = useCourse();
  const navigate = useNavigate();
  const dashboardPath = useDashboardPath();
  const [open, setOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelId = useId();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Candidate';

  const defaultActions: AccountAction[] = [
    {
      label: isAdmin ? 'Admin Dashboard' : 'Candidate Dashboard',
      description: isAdmin ? 'Manage platform' : 'Courses, validity & certificates',
      icon: faGraduationCap,
      onSelect: () => navigate(dashboardPath || '/user/dashboard'),
    }
  ];

  const actions = accountActions && accountActions.length > 0 ? accountActions : defaultActions;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="course-store-header">
      {/* Top Main Navigation Bar */}
      <div className="csh-top">
        {/* Left: Location Widget / Exam standards badge */}
        <div className="csh-standards" title="Prepare for Government Exams">
          <FontAwesomeIcon icon={faAward} aria-hidden="true" className="csh-standards-icon" />
          <div className="csh-standards-text">
            <span>Government Exam Standards</span>
            <strong>Exam Skills Preparation</strong>
          </div>
        </div>

        {/* Center: Integrated Merged Search Bar with Category Dropdown */}
        <form
          className="csh-search"
          role="search"
          aria-label="Find typing courses"
          onSubmit={event => {
            event.preventDefault();
            searchRef.current?.focus();
          }}
        >
          <select
            value={selectedCategory}
            onChange={event => onCategoryChange(event.target.value)}
            aria-label="Select course category"
            className="csh-category-select tcl-category-dropdown"
          >
            {COURSE_CATEGORIES.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            ref={searchRef}
            type="search"
            value={searchTerm}
            onChange={event => onSearchChange(event.target.value)}
            aria-label="Search courses"
            placeholder="Search premium courses — SSC CGL, RRB NTPC, Complete Typing Course…"
            className="csh-search-input tcl-search-input"
          />
          {searchTerm && (
            <button
              className="csh-clear"
              type="button"
              aria-label="Clear course search"
              onClick={() => {
                onSearchChange('');
                searchRef.current?.focus();
              }}
            >
              ×
            </button>
          )}
          <button className="csh-search-submit tcl-search-submit-btn" type="submit" aria-label="Search courses">
            <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
          </button>
        </form>

        {/* Right: Account Widget */}
        <div
          className="csh-account"
          ref={accountRef}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
          }}
        >
          <button
            ref={triggerRef}
            type="button"
            className={`csh-account-trigger${user ? ' is-logged-in' : ''}`}
            aria-expanded={user ? open : undefined}
            aria-controls={user && open ? panelId : undefined}
            onClick={() => (user ? setOpen(!open) : onSignIn?.())}
            title={user ? 'My Profile Options & Progress' : 'Sign In / Candidate Account'}
          >
            <span className={`csh-avatar${user ? ' is-signed-in' : ''}`} aria-hidden="true">
              {user ? firstName.charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUser} />}
            </span>
            <span className="csh-account-copy">
              <span className="csh-subtext">{user ? `Hello, ${firstName}` : 'Hello, Sign In'}</span>
              <strong className="csh-maintext">
                {user ? 'My Account' : 'Account & Courses'}
                {user && <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" style={{ fontSize: 9, marginLeft: 4 }} />}
              </strong>
            </span>
          </button>

          {/* Account Dropdown Drawer */}
          {user && open && (
            <div className="csh-account-panel" id={panelId}>
              {/* User Identity Header Card */}
              <div className="csh-profile-summary">
                <div className="csh-avatar-wrap">
                  <span className="csh-avatar-large" aria-hidden="true">
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                  <span className="csh-verified-badge" title="Verified Candidate">
                    <FontAwesomeIcon icon={faShieldAlt} />
                  </span>
                </div>
                <div className="csh-profile-meta">
                  <strong className="csh-user-name">{user.name || 'Candidate'}</strong>
                  <span className="csh-user-email">{user.email || user.mobile}</span>
                  <span className="csh-student-pill">
                    <FontAwesomeIcon icon={faAward} style={{ marginRight: 4 }} />
                    {isAdmin ? 'Administrator' : purchasedCourses?.length ? 'Enrolled Student' : 'Candidate Account'}
                  </span>
                </div>
              </div>

              <div className="csh-dropdown-label">ACCOUNT OPTIONS</div>

              <div className="csh-account-actions">
                {actions.map(action => (
                  <button
                    type="button"
                    key={action.label}
                    className="csh-action-btn"
                    onClick={() => {
                      setOpen(false);
                      action.onSelect();
                    }}
                  >
                    <div className="csh-action-icon-tile csh-icon-blue">
                      <FontAwesomeIcon icon={action.icon} aria-hidden="true" />
                    </div>
                    <div className="csh-action-text">
                      <strong>{action.label}</strong>
                      {action.description && <small>{action.description}</small>}
                    </div>
                    <FontAwesomeIcon icon={faChevronRight} className="csh-action-arrow" aria-hidden="true" />
                  </button>
                ))}

                <div className="csh-divider" />

                <button
                  type="button"
                  className="csh-action-btn csh-logout-btn"
                  onClick={() => {
                    setOpen(false);
                    if (onSignOut) onSignOut();
                    else logout();
                  }}
                >
                  <div className="csh-action-icon-tile csh-icon-red">
                    <FontAwesomeIcon icon={faSignOutAlt} aria-hidden="true" />
                  </div>
                  <div className="csh-action-text">
                    <strong style={{ color: '#dc2626' }}>Log Out</strong>
                    <small>Sign out of this session</small>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subbar: Horizontal Categories Bar */}
      <div className="csh-bottom">
        <nav className="csh-categories" aria-label="Course categories">
          {COURSE_CATEGORIES.map(category => (
            <button
              key={category.id}
              type="button"
              className={`csh-category-pill${selectedCategory === category.id ? ' is-active' : ''}`}
              aria-pressed={selectedCategory === category.id}
              onClick={() => onCategoryChange(category.id)}
            >
              <FontAwesomeIcon icon={category.icon} aria-hidden="true" style={{ fontSize: 11, marginRight: 6 }} />
              {category.name}
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="csh-certificate"
          onClick={onCertificateClick || (() => navigate('/courses/complete-typing-course'))}
          title="Download verified typing completion certificate"
        >
          <FontAwesomeIcon icon={certificateReady ? faAward : faAward} aria-hidden="true" style={{ marginRight: 6 }} />
          {certificateReady ? 'Download Certificate' : 'Certificate after course completion'}
        </button>
      </div>
    </div>
  );
}
