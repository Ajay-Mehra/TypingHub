import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faUserPlus,
  faTrophy
} from '@fortawesome/free-solid-svg-icons';
import LiveExams from './LiveExams';
import CompetitionManager from './CompetitionManager';
import './DepartmentPages.css';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

const ExamCompetition: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'live-exams',
      title: 'Live Exams',
      description: 'Manage live examination sessions',
      icon: faUserPlus,
      color: 'blue'
    },
    {
      id: 'competition-manager',
      title: 'Competition Manager',
      description: 'Create and manage competitions',
      icon: faTrophy,
      color: 'orange'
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
      case 'live-exams':
        return <LiveExams />;
      case 'competition-manager':
        return <CompetitionManager />;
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
          <h1 className="department-page-title">Exam & Competition</h1>
          <p className="department-page-subtitle">Handle live exams and competition events</p>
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

export default ExamCompetition;
