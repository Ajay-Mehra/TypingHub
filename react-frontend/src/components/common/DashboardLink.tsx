import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import UserAuthModal from '../Auth/UserAuthModal';
import { dashboardPathFor } from '../../utils/coursePlans';

/** Where "Go to dashboard" leads for whoever is signed in (null = signed out). */
export const useDashboardPath = (): string | null => {
  const { user } = useAuth();
  const { purchasedCourses } = useCourse();
  return dashboardPathFor(user?.role, Boolean(user), (purchasedCourses || []).length > 0);
};

/**
 * "Go to dashboard" for every audience: signed out it is a "Sign in" button
 * (the sign-in dialog keeps the visitor on this page), admins go to the admin
 * panel, buyers to My Courses and other students to their dashboard.
 */
const DashboardLink: React.FC<{ className?: string; label?: string }> = ({ className, label = 'Go to dashboard' }) => {
  const path = useDashboardPath();
  const [signInOpen, setSignInOpen] = useState(false);
  if (!path) {
    return (
      <>
        <button type="button" className={className} onClick={() => setSignInOpen(true)}>Sign in</button>
        <UserAuthModal isOpen={signInOpen} onClose={() => setSignInOpen(false)} modalType="login" redirectOnSuccess={false} />
      </>
    );
  }
  return <Link to={path} className={className}>{label}</Link>;
};

export default DashboardLink;
