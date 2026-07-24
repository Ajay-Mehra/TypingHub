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

      <div className="departments-container">
        <div className="department-section">
          <h2 className="department-section-title">Passage Management Department</h2>
          <div className="department-card blue" onClick={() => handleDepartmentClick(departments[0].route)}>
            <div className="department-icon-circle blue-icon">
              <FontAwesomeIcon icon={departments[0].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[0].title}</h3>
            <p className="department-description">{departments[0].description}</p>
          </div>
        </div>

        <div className="department-section">
          <h2 className="department-section-title">Exam & Competition Department</h2>
          <div className="department-card orange" onClick={() => handleDepartmentClick(departments[1].route)}>
            <div className="department-icon-circle orange-icon">
              <FontAwesomeIcon icon={departments[1].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[1].title}</h3>
            <p className="department-description">{departments[1].description}</p>
          </div>
        </div>

        <div className="department-section">
          <h2 className="department-section-title">Content & Products Department</h2>
          <div className="department-card green" onClick={() => handleDepartmentClick(departments[2].route)}>
            <div className="department-icon-circle green-icon">
              <FontAwesomeIcon icon={departments[2].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[2].title}</h3>
            <p className="department-description">{departments[2].description}</p>
          </div>
        </div>

        <div className="department-section">
          <h2 className="department-section-title">Admin & User Control Department</h2>
          <div className="department-card purple" onClick={() => handleDepartmentClick(departments[3].route)}>
            <div className="department-icon-circle purple-icon">
              <FontAwesomeIcon icon={departments[3].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[3].title}</h3>
            <p className="department-description">{departments[3].description}</p>
          </div>
        </div>

        <div className="department-section">
          <h2 className="department-section-title">Ads and News Department</h2>
          <div className="department-card red" onClick={() => handleDepartmentClick(departments[4].route)}>
            <div className="department-icon-circle red-icon">
              <FontAwesomeIcon icon={departments[4].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[4].title}</h3>
            <p className="department-description">{departments[4].description}</p>
          </div>
        </div>

        <div className="department-section">
          <h2 className="department-section-title">Courses & Coupons Department</h2>
          <div className="department-card teal" onClick={() => handleDepartmentClick(departments[5].route)}>
            <div className="department-icon-circle teal-icon">
              <FontAwesomeIcon icon={departments[5].icon} className="department-icon" />
            </div>
            <h3 className="department-title">{departments[5].title}</h3>
            <p className="department-description">{departments[5].description}</p>
          </div>
        </div>
      </div>

      <div className="department-footer">
        <p>🛡️ <strong>Secure Admin Portal</strong> — Authorized access only</p>
      </div>
    </div>
  );
};

export default DepartmentHome;
