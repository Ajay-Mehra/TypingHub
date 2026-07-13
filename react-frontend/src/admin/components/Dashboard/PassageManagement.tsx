import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faPlus,
  faList,
  faUserPlus,
  faClipboardList
} from '@fortawesome/free-solid-svg-icons';
import AddPassage from './AddPassage';
import ViewPassages from './ViewPassages';
import AssignPassage from './AssignPassage';
import AssignedPassagesPage from './AssignedPassagesPage';
import { useAdmin } from '../../../contexts/AdminContext';
import './DepartmentPages.css';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

const PassageManagement: React.FC = () => {
  const navigate = useNavigate();
  const { passages } = useAdmin();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'add-passage',
      title: 'Add Passage',
      description: 'Create new typing passages',
      icon: faPlus,
      color: 'blue'
    },
    {
      id: 'view-passages',
      title: 'View Passages',
      description: 'Browse and edit existing passages',
      icon: faList,
      color: 'green'
    },
    {
      id: 'assign-passage',
      title: 'Assign Passage to Tests',
      description: 'Link passages to test types',
      icon: faUserPlus,
      color: 'orange'
    },
    {
      id: 'assigned-passages',
      title: 'Assigned Passages',
      description: 'View passage assignments',
      icon: faClipboardList,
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
      case 'add-passage':
        return <AddPassage onPassageAdded={async () => {}} />;
      case 'view-passages':
        return <ViewPassages passages={passages} onEdit={() => {}} onDelete={() => {}} />;
      case 'assign-passage':
        return <AssignPassage passages={passages} onPassageAssigned={async () => {}} />;
      case 'assigned-passages':
        return <AssignedPassagesPage />;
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
          <h1 className="department-page-title">Passage Management</h1>
          <p className="department-page-subtitle">Manage typing passages, assignments and content</p>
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

export default PassageManagement;
