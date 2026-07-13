import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faUserPlus,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import AdminRequests from '../AdminRequests/AdminRequests';
import DeleteRequests from '../DeleteRequests/DeleteRequests';
import './DepartmentPages.css';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

const AdminControl: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'admin-requests',
      title: 'Admin Requests',
      description: 'Review and approve admin applications',
      icon: faUserPlus,
      color: 'blue'
    },
    {
      id: 'delete-requests',
      title: 'Delete Requests',
      description: 'Handle user deletion requests',
      icon: faTrash,
      color: 'purple'
    }
  ];

  const handleBack = () => {
    if (activeSection) {
      setActiveSection(null);
    } else {
      navigate('/admin/dashboard');
    }
  };

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'admin-requests':
        return <AdminRequests />;
      case 'delete-requests':
        return <DeleteRequests />;
      default:
        return null;
    }
  };

  if (activeSection) {
    return (
      <div className="department-page">
        <div className="department-page-header">
          <button onClick={handleBack} className="back-button">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back</span>
          </button>
          <h2 className="section-title">
            {sections.find(s => s.id === activeSection)?.title}
          </h2>
        </div>
        <div className="section-content">
          {renderSectionContent()}
        </div>
      </div>
    );
  }

  return (
    <div className="department-page">
      <div className="department-page-header">
        <div className="header-info">
          <h1 className="department-page-title">Admin & User Control</h1>
          <p className="department-page-subtitle">Handle admin and user deletion requests</p>
        </div>
        <button onClick={handleBack} className="back-button">
          <FontAwesomeIcon icon={faArrowLeft} />
          <span>Back</span>
        </button>
      </div>

      <div className="sections-grid">
        {sections.map((section) => (
          <div
            key={section.id}
            className={`section-card ${section.color}`}
            onClick={() => handleSectionClick(section.id)}
          >
            <div className={`section-icon-circle ${section.color}-icon`}>
              <FontAwesomeIcon icon={section.icon} className="section-icon" />
            </div>
            <h3 className="section-card-title">{section.title}</h3>
            <p className="section-card-description">{section.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminControl;
