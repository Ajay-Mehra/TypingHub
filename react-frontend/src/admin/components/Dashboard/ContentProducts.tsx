import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faList,
  faBox,
  faTruck
} from '@fortawesome/free-solid-svg-icons';
import BlogManager from '../BlogManager/BlogManager';
import AdminCardManager from './AdminCardManager';
import AdminCouponManager from './AdminCouponManager';
import ProductManager from '../ProductManager/ProductManager';
import OrderManager from '../OrderManager/OrderManager';
import './DepartmentPages.css';

interface Section {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

const ContentProducts: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const sections: Section[] = [
    {
      id: 'product-manager',
      title: 'Product Manager',
      description: 'Manage store products and listings',
      icon: faBox,
      color: 'purple'
    },
    {
      id: 'order-manager',
      title: 'Orders & Shipping Manager',
      description: 'Manage customer orders, courier tracking AWB & COD fraud control',
      icon: faTruck,
      color: 'blue'
    },
    {
      id: 'blog-manager',
      title: 'Blog Manager',
      description: 'Create and manage blog posts',
      icon: faList,
      color: 'blue'
    },
    {
      id: 'manage-cards',
      title: 'Manage Cards',
      description: 'Handle card packages and pricing',
      icon: faList,
      color: 'green'
    },
    {
      id: 'manage-coupons',
      title: 'Manage Coupons',
      description: 'Create discount coupons and offers',
      icon: faList,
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
      case 'blog-manager':
        return <BlogManager />;
      case 'manage-cards':
        return <AdminCardManager />;
      case 'manage-coupons':
        return <AdminCouponManager />;
      case 'product-manager':
        return <ProductManager />;
      case 'order-manager':
        return <OrderManager />;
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
          <h1 className="department-page-title">Content & Products</h1>
          <p className="department-page-subtitle">Manage blogs, cards, coupons and products</p>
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

export default ContentProducts;
