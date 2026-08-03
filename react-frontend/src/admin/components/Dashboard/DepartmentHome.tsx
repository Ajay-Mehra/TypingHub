import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileAlt, 
  faTrophy, 
  faShoppingCart, 
  faUserShield,
  faSignOutAlt,
  faBullhorn,
  faGraduationCap
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import './DepartmentHome.css';

interface Department {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  route: string;
  itemCount: number;
}

const DepartmentHome: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const departments: Department[] = [
    {
      id: 'passage-management',
      title: 'Passage Management',
      description: 'Manage typing passages, assignments and content',
      icon: faFileAlt,
      color: 'blue',
      route: '/admin/department/passage-management',
      itemCount: 4
    },
    {
      id: 'exam-competition',
      title: 'Exam & Competition',
      description: 'Handle live exams and competition events',
      icon: faTrophy,
      color: 'orange',
      route: '/admin/department/exam-competition',
      itemCount: 2
    },
    {
      id: 'content-products',
      title: 'Content & Products',
      description: 'Manage blogs, cards, coupons and products',
      icon: faShoppingCart,
      color: 'green',
      route: '/admin/department/content-products',
      itemCount: 4
    },
    {
      id: 'admin-control',
      title: 'Admin & User Control',
      description: 'Handle admin and user deletion requests',
      icon: faUserShield,
      color: 'purple',
      route: '/admin/department/admin-control',
      itemCount: 2
    },
    {
      id: 'ads-news',
      title: 'Ads and News',
      description: 'Manage custom news and slides for hero section',
      icon: faBullhorn,
      color: 'red',
      route: '/admin/department/ads-news',
      itemCount: 1
    },
    {
      id: 'courses-coupons',
      title: 'Course & Coupon Manager',
      description: 'Manage typing courses, validity, prices, and coupons discount codes',
      icon: faGraduationCap,
      color: 'teal',
      route: '/admin/department/courses-coupons',
      itemCount: 2
    }
  ];

  const handleDepartmentClick = (route: string) => {
    navigate(route);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin-secret-9382xj');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <div className="department-home">
      <div className="admin-master-container">
        {/* Header */}
        <div className="department-header">
          <div className="header-content">
            <h1 className="department-main-title">Admin Dashboard</h1>
            <p className="department-subtitle">Select a department to manage platform operations</p>
          </div>
          <button onClick={handleLogout} className="logout-button">
            <FontAwesomeIcon icon={faSignOutAlt} />
            <span>Logout</span>
          </button>
        </div>

        {/* Department Cards Grid */}
        <div className="departments-container">
          {departments.map((dept) => (
            <div key={dept.id} className={`department-card ${dept.color}`} onClick={() => handleDepartmentClick(dept.route)}>
              <span className="department-label">{dept.title} Department</span>
              <div className="department-icon-circle">
                <FontAwesomeIcon icon={dept.icon} className="department-icon" />
              </div>
              <h3 className="department-title">{dept.title}</h3>
              <p className="department-description">{dept.description}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="department-footer">
          <p>🛡️ <strong>Secure Admin Portal</strong> — Authorized access only</p>
        </div>
      </div>
    </div>
  );
};

export default DepartmentHome;
