import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faNewspaper,
  faBullhorn,
  faBriefcase
} from '@fortawesome/free-solid-svg-icons';
import HeroSlideManager from './HeroSlideManager';
import NoticeManager from './NoticeManager';
import './DepartmentPages.css';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

const AdsAndNews: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'news-manager',
      title: 'News Manager',
      description: 'Manage custom news and slides for hero section',
      icon: faNewspaper,
      color: 'red'
    },
    {
      id: 'notice-manager',
      title: 'Recruitment & Notices',
      description: 'Post open roles and team announcements to the admin login page',
      icon: faBriefcase,
      color: 'blue'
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
      case 'news-manager':
        return <HeroSlideManager />;
      case 'notice-manager':
        return <NoticeManager />;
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
          <h1 className="department-page-title">Ads and News</h1>
          <p className="department-page-subtitle">Hero slides, recruitment posts and admin notices</p>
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

export default AdsAndNews;
