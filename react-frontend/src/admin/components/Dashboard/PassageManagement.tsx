import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faPlus,
  faList,
  faInbox,
  faBook
} from '@fortawesome/free-solid-svg-icons';
import AddPassage from './AddPassage';
import ViewPassages from './ViewPassages';
import UnassignedPassages from './UnassignedPassages';
import AllPassages from './AllPassages';
import { useAdmin } from '../../../contexts/AdminContext';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';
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
  const { passages, setPassages } = useAdmin();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [currentEditPassage, setCurrentEditPassage] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Fetch passages on component mount
  useEffect(() => {
    const fetchPassages = async () => {
      try {
        const token = getAccessToken();
        if (!token) {
          console.error('No authentication token found');
          return;
        }

        const response = await fetch(`${API_CONFIG.BASE_URL}/passages`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch passages');
        }
        
        const data = await response.json();
        console.log('Fetched passages in PassageManagement:', data);
        setPassages(data || []);
      } catch (error) {
        console.error('Error fetching passages:', error);
      }
    };

    fetchPassages();
  }, [setPassages]);

  const sections: Section[] = [
    {
      id: 'add-passage',
      title: 'Add Passage',
      description: 'Create new typing passages and assign to tests/courses',
      icon: faPlus,
      color: 'blue'
    },
    {
      id: 'view-passages',
      title: 'View Passages',
      description: 'Browse, edit, filter, and import/export passages',
      icon: faList,
      color: 'green'
    },
    {
      id: 'unassigned-passages',
      title: 'Unassigned Passages',
      description: 'View and assign passages that are not linked to any test or course',
      icon: faInbox,
      color: 'orange'
    },
    {
      id: 'all-passages',
      title: 'All Passages',
      description: 'View complete list of all passages added to the system',
      icon: faBook,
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

  const handleEditPassage = (passageId: string) => {
    console.log('PassageManagement handleEditPassage called with ID:', passageId);
    const passage = passages.find(p => p._id === passageId);
    if (!passage) {
      alert('Passage not found');
      return;
    }
    console.log('Opening edit modal for passage:', passage);
    setCurrentEditPassage(passage);
    setIsEditModalOpen(true);
  };

  const handleDeletePassage = async (passageId: string) => {
    console.log('PassageManagement handleDeletePassage called with ID:', passageId);
    const passage = passages.find(p => p._id === passageId);
    if (!passage) {
      alert('Passage not found');
      return;
    }

    try {
      console.log('Deleting passage:', passageId);
      const response = await fetch(`/api/passages/${passageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete passage');
      }

      console.log('Delete successful, updating state');
      setPassages(passages.filter(p => p._id !== passageId));
      alert('Passage deleted successfully!');
    } catch (error) {
      console.error('Error deleting passage:', error);
      alert('Failed to delete passage. Please try again.');
    }
  };

  const handleSaveEdit = async () => {
    if (!currentEditPassage) return;

    try {
      console.log('Saving passage:', currentEditPassage);
      const response = await fetch(`/api/passages/${currentEditPassage._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: currentEditPassage.title,
          content: currentEditPassage.content,
          testTypes: currentEditPassage.testTypes // Preserve or update testTypes if needed
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update passage');
      }

      const updatedPassage = await response.json();
      console.log('Update successful:', updatedPassage);
      setPassages(passages.map(p => p._id === updatedPassage._id ? updatedPassage : p));
      setIsEditModalOpen(false);
      setCurrentEditPassage(null);
      alert('Passage updated successfully!');
    } catch (error) {
      console.error('Error updating passage:', error);
      alert('Failed to update passage. Please try again.');
    }
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'add-passage':
        return <AddPassage onPassageAdded={async () => {}} />;
      case 'view-passages':
        return <ViewPassages passages={passages} onEdit={handleEditPassage} onDelete={handleDeletePassage} />;
      case 'unassigned-passages':
        return <UnassignedPassages onEdit={handleEditPassage} />;
      case 'all-passages':
        return <AllPassages onEdit={handleEditPassage} />;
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

        {/* Edit Passage Modal */}
        {isEditModalOpen && currentEditPassage && (
          <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Edit Passage</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSaveEdit();
              }}>
                <div className="form-group">
                  <label htmlFor="edit-title">Passage Title:</label>
                  <input
                    type="text"
                    id="edit-title"
                    value={currentEditPassage.title}
                    onChange={(e) => setCurrentEditPassage({
                      ...currentEditPassage,
                      title: e.target.value
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-content">Passage Content:</label>
                  <textarea
                    id="edit-content"
                    value={currentEditPassage.content}
                    onChange={(e) => setCurrentEditPassage({
                      ...currentEditPassage,
                      content: e.target.value
                    })}
                    required
                    rows={10}
                  />
                </div>
                <div className="button-group">
                  <button type="submit" className="save-btn">Save Changes</button>
                  <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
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
