import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faArrowRight,
  faChartPie,
  faBox,
  faTruck,
  faNewspaper,
  faCheckCircle,
  faSlidersH,
  faShoppingBag,
  faEdit
} from '@fortawesome/free-solid-svg-icons';
import BlogManager from '../BlogManager/BlogManager';
import ProductManager from '../ProductManager/ProductManager';
import { OrderManager } from '../OrderManager/OrderManager';
import { productAPI, orderAPI } from '../../../services/api';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './DepartmentPages.css';

const ContentProducts: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'blogs'>('overview');

  // Overview Metrics State
  const [productsCount, setProductsCount] = useState<number>(0);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [blogsCount, setBlogsCount] = useState<number>(0);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);

  // Fetch quick metrics for Overview Tab
  useEffect(() => {
    const fetchOverviewStats = async () => {
      try {
        setLoadingStats(true);
        // 1. Products
        try {
          const prodResp = await productAPI.getAllProducts();
          const prods = (prodResp.products || []).map((p: any) => ({ ...p, id: p._id }));
          setProductsCount(prods.length);
          setRecentProducts(prods.slice(0, 6));
        } catch (e) {
          console.error('Failed to fetch products for stats:', e);
        }

        // 2. Orders
        try {
          const token = getAccessToken();
          const ordResp = token ? await orderAPI.getAllOrdersAdmin(token).catch(() => ({ orders: [] })) : { orders: [] };
          const ords = ordResp.orders || [];
          setOrdersCount(ords.length);
        } catch (e) {
          console.error('Failed to fetch orders for stats:', e);
        }

        // 3. Blogs
        try {
          const token = getAccessToken();
          const blogResp = await fetch(`${API_CONFIG.BASE_URL}/blogs/admin`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          if (blogResp.ok) {
            const blogData = await blogResp.json();
            const count = typeof blogData.total === 'number'
              ? blogData.total
              : Array.isArray(blogData)
                ? blogData.length
                : Array.isArray(blogData.blogs)
                  ? blogData.blogs.length
                  : 0;
            setBlogsCount(count);
          }
        } catch (e) {
          console.error('Failed to fetch blogs for stats:', e);
        }
      } finally {
        setLoadingStats(false);
      }
    };

    fetchOverviewStats();
  }, []);

  return (
    <>
      <Helmet>
        <title>Content &amp; Products — TypingHub Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      <div className="department-page">
        <div className="dept-page-master-shell">
          
          {/* Top Subpage Header */}
          <header className="dept-subpage-header">
            <div className="dept-subpage-info">
              <div className="dept-breadcrumb-row">
                <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">Content &amp; Products Department</span>
              </div>
              <h1 className="dept-subpage-title">Content &amp; Products Operations</h1>
              <p className="dept-subpage-desc">
                Central management for TypeGear store catalog, customer order dispatch &amp; courier tracking, and SEO editorial articles.
              </p>
            </div>

            <div className="dept-subpage-actions">
              <button onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </header>

          {/* Department Navigation Tab Bar */}
          <nav className="dept-navigation-tabbar" aria-label="Content and products navigation">
            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <FontAwesomeIcon icon={faChartPie} />
              <span>1. Overview &amp; Catalog Stats</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'products' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <FontAwesomeIcon icon={faBox} />
              <span>2. Products &amp; Inventory</span>
              <span className="tab-pill-count">{productsCount}</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'orders' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <FontAwesomeIcon icon={faTruck} />
              <span>3. Orders &amp; Shipments</span>
              <span className="tab-pill-count">{ordersCount}</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'blogs' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('blogs')}
            >
              <FontAwesomeIcon icon={faNewspaper} />
              <span>4. Blog &amp; Editorial Articles</span>
              <span className="tab-pill-count">{blogsCount}</span>
            </button>
          </nav>

          {/* Department Body Content */}
          <div className="dept-tab-body">
            
            {/* =========================================================================
                TAB 1: OVERVIEW & CATALOG STATS
               ========================================================================= */}
            {activeTab === 'overview' && (
              <div className="passage-overview-view">
                
                {/* 4-Stage Operational Pipeline Cards */}
                <div className="passage-pipeline-section">
                  <div className="pipeline-head">
                    <h3 className="section-subtitle">Operational Modules &amp; Inventory Hub</h3>
                    <span className="pipeline-badge">Store &amp; Editorial Engine</span>
                  </div>

                  <div className="pipeline-cards-container">
                    <div className="pipeline-track-line" aria-hidden="true"></div>

                    <div className="pipeline-grid">
                      
                      {/* Card 1: TypeGear Products */}
                      <div className="pipeline-card stage-blue" onClick={() => setActiveTab('products')} title="Manage Store Products">
                        <div className="pipeline-step-pill">STORE INVENTORY</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faBox} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">TypeGear Products</span>
                            <div className="pipeline-card-value">{loadingStats ? '—' : productsCount} <span className="val-sub">Listed</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Typing keyboards, accessories, keycaps &amp; gear</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Manage Products <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 2: Orders & Fulfilment */}
                      <div className="pipeline-card stage-orange" onClick={() => setActiveTab('orders')} title="Manage Customer Orders">
                        <div className="pipeline-step-pill">DISPATCH &amp; AWB</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faTruck} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Orders &amp; Shipments</span>
                            <div className="pipeline-card-value">{loadingStats ? '—' : ordersCount} <span className="val-sub">Orders</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Customer order tracking, AWB &amp; COD fraud control</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Track Orders <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 3: Editorial Articles */}
                      <div className="pipeline-card stage-teal" onClick={() => setActiveTab('blogs')} title="Manage Editorial Blog Posts">
                        <div className="pipeline-step-pill">SEO &amp; CONTENT</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faNewspaper} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Editorial Articles</span>
                            <div className="pipeline-card-value">{loadingStats ? '—' : blogsCount} <span className="val-sub">Posts</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Organic search guides, typing tutorials &amp; news</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Manage Blogs <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 4: Store Fulfillment Settings */}
                      <div className="pipeline-card stage-rose" onClick={() => setActiveTab('orders')} title="View Store Fulfillment Controls">
                        <div className="pipeline-step-pill">STORE CONTROLS</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faSlidersH} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Fulfillment Controls</span>
                            <div className="pipeline-card-value">100% <span className="val-sub">Ready &amp; Guarded</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Free shipping threshold &amp; payment fraud guards</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Configure Logistics <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Split Section: Quick Radar */}
                <div className="passage-stats-split-grid">
                  
                  {/* Store Operations Snapshot */}
                  <div className="passage-stat-block">
                    <div className="stat-block-head">
                      <h4>E-Commerce Store Logistics</h4>
                      <span className="badge-tag blue-tag"><FontAwesomeIcon icon={faShoppingBag} /> Store Live</span>
                    </div>
                    <div className="exam-radar-stats-grid">
                      <div className="radar-stat-box">
                        <span className="r-label">Catalog Products</span>
                        <strong className="r-val text-blue">{productsCount} Items</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Total Shipments</span>
                        <strong className="r-val text-purple">{ordersCount} Orders</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Cash on Delivery</span>
                        <strong className="r-val text-green">● ENABLED</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Free Shipping</span>
                        <strong className="r-val text-gray">&gt; ₹499</strong>
                      </div>
                    </div>
                  </div>

                  {/* Editorial Blog Summary */}
                  <div className="passage-stat-block advisory-block">
                    <div className="stat-block-head">
                      <h4>Editorial &amp; SEO Blog Network</h4>
                      <span className="badge-tag green-tag"><FontAwesomeIcon icon={faCheckCircle} /> AdSense Ready</span>
                    </div>
                    <div className="exam-radar-stats-grid">
                      <div className="radar-stat-box">
                        <span className="r-label">Published Articles</span>
                        <strong className="r-val text-blue">{blogsCount} Articles</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Target Audience</span>
                        <strong className="r-val text-purple">Typing &amp; Exams</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">AdSense Status</span>
                        <strong className="r-val text-green">✓ Verified</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Category Routing</span>
                        <strong className="r-val text-gray">4 Core Pillars</strong>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Quick Products Preview Feed — Exact 1:1 Matching ProductManager Layout */}
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>Latest Store Products ({recentProducts.length})</h4>
                      <span className="head-sub">Instant preview of inventory items listed on TypeGear store</span>
                    </div>
                    <button type="button" className="view-all-link-btn" onClick={() => setActiveTab('products')}>
                      Open Products Manager →
                    </button>
                  </div>

                  <div className="pm-table-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', background: '#ffffff' }}>
                    <table className="pm-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                            <span style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>Product Title &amp; Details</span>
                          </th>
                          <th style={{ width: '90px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentProducts.length === 0 ? (
                          <tr>
                            <td colSpan={2} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                              No products listed yet. Click "2. Products &amp; Inventory" to add your first product.
                            </td>
                          </tr>
                        ) : (
                          recentProducts.map((product) => {
                            const productTitle = product.title || product.name || 'TypeGear Product';
                            const productPrice = product.discountedPrice || product.originalPrice || product.price || 0;
                            const isProductActive = product.isActive !== false;

                            return (
                              <tr key={product._id || product.id}>
                                <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                                    <span style={{ fontWeight: 650, fontSize: '13.5px', color: '#0f172a', flexShrink: 0 }}>
                                      {productTitle}
                                    </span>
                                    <span
                                      style={{
                                        fontSize: '11px',
                                        padding: '2px 7px',
                                        borderRadius: '4px',
                                        background: isProductActive ? '#f0fdf4' : '#fef2f2',
                                        color: isProductActive ? '#166534' : '#dc2626',
                                        border: isProductActive ? '1px solid #bbf7d0' : '1px solid #fecaca',
                                        fontWeight: 650,
                                        flexShrink: 0
                                      }}
                                    >
                                      {isProductActive ? '✅ Active' : '❌ Inactive'}
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                    <span style={{ color: '#059669', fontWeight: 700, fontSize: '13px', flexShrink: 0 }}>
                                      ₹{productPrice}
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                    <span style={{ color: '#64748b', fontSize: '12.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                      {product.description || `Category: ${product.category || 'gear'}`}
                                    </span>
                                  </div>
                                </td>
                                <td className="pm-actions-cell" style={{ textAlign: 'center', padding: '10px 16px', width: '90px' }}>
                                  <button
                                    className="edit-btn"
                                    onClick={() => setActiveTab('products')}
                                    title="Manage Product"
                                  >
                                    <FontAwesomeIcon icon={faEdit} /> Manage
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* =========================================================================
                TAB 2: PRODUCTS & INVENTORY
               ========================================================================= */}
            {activeTab === 'products' && (
              <div className="dept-embedded-module-wrap">
                <ProductManager />
              </div>
            )}

            {/* =========================================================================
                TAB 3: ORDERS & SHIPMENTS
               ========================================================================= */}
            {activeTab === 'orders' && (
              <div className="dept-embedded-module-wrap">
                <OrderManager />
              </div>
            )}

            {/* =========================================================================
                TAB 4: BLOG & EDITORIAL ARTICLES
               ========================================================================= */}
            {activeTab === 'blogs' && (
              <div className="dept-embedded-module-wrap">
                <BlogManager />
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default ContentProducts;
