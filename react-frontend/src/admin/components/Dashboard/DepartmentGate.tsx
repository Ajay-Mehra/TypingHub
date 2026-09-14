import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faLock } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { canAccessDepartment, DEPARTMENT_LABELS } from '../../constants/departments';
import './DepartmentPages.css';

interface DepartmentGateProps {
  department: string;
  children: React.ReactNode;
}

const DepartmentGate: React.FC<DepartmentGateProps> = ({ department, children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (canAccessDepartment(user, department)) {
    return <>{children}</>;
  }

  const label = DEPARTMENT_LABELS[department] || 'this department';

  return (
    <div className="department-page">
      <div className="dept-page-master-shell" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '16px' }} />
        <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>
          Department locked
        </h2>
        <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 0 20px 0' }}>
          Your account is not assigned to {label}. Ask the Super Admin if you need access.
        </p>
        <button onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">
          <FontAwesomeIcon icon={faArrowLeft} />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
};

export default DepartmentGate;
