import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrash,
  faSearch,
  faCheck,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import { Product } from '../../../types/Product';
import { productAPI } from '../../../services/api';
import { getAccessToken } from '../../../utils/authToken';
import './ProductManager.css';

const ProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'date' | 'rating'>('name');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setInitialLoading(true);
      try {
        const resp = await productAPI.getAllProducts();
        const items: Product[] = (resp.products || []).map((p: any) => ({ ...p, id: p._id }));
        setProducts(items);
        setFilteredProducts(items);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to load products');
      } finally {
        setInitialLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    let filtered = products.filter(p => {
      const matchSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      return matchSearch && matchCat;
    });
    switch (sortBy) {
      case 'price': filtered.sort((a, b) => a.discountedPrice - b.discountedPrice); break;
      case 'date':  filtered.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()); break;
      case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;
      default: filtered.sort((a, b) => a.title.localeCompare(b.title));
    }
    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory, sortBy]);

  const handleSaveProduct = async (productData: Partial<Product>) => {
    const token = getAccessToken() || '';
    const payload: any = { ...productData };
    if (!payload.images || payload.images.length === 0 || !payload.images[0]) {
      payload.images = ['/images/Main_LOGO.webp'];
    }
    try {
      if (editingProduct) {
        const updated = await productAPI.updateProduct(editingProduct._id, payload, token);
        setProducts(products.map(p => p._id === editingProduct._id ? updated : p));
        setFilteredProducts(filteredProducts.map(p => p._id === editingProduct._id ? updated : p));
      } else {
        const created = await productAPI.createProduct(payload, token);
        setProducts([...products, created]);
        setFilteredProducts([...filteredProducts, created]);
      }
      setError(null);
    } finally {
      setIsModalOpen(false);
      setEditingProduct(null);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      const token = getAccessToken() || '';
      await productAPI.deleteProduct(productToDelete._id, token);
      setProducts(products.filter(p => p._id !== productToDelete._id));
      setFilteredProducts(filteredProducts.filter(p => p._id !== productToDelete._id));
      setError(null);
    } finally {
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const getVendorColor = (vendor: string) => {
    switch (vendor) {
      case 'amazon': return '#ff9900';
      case 'flipkart': return '#2874f0';
      case 'meesho': return '#ff6b6b';
      default: return '#6b7280';
    }
  };

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'keyboard', name: 'Keyboards' },
    { id: 'mouse', name: 'Mouse & Mousepads' },
    { id: 'furniture', name: 'Furniture' },
    { id: 'electronics', name: 'Electronics' },
    { id: 'books', name: 'Books & Study' },
    { id: 'accessories', name: 'Accessories' },
    { id: 'stationery', name: 'Stationery' },
    { id: 'cables', name: 'Cables' },
    { id: 'lighting', name: 'Lighting' },
    { id: 'audio', name: 'Audio' },
    { id: 'storage', name: 'Storage' },
  ];

  return (
    <div className="product-manager">
      <div className="product-manager-fixed-header"></div>
      <div className="product-manager-scrollable-content">
        {error && <div className="error-message">{error}</div>}

        {/* Controls Section */}
        <div className="form-section">
          <div className="section-title">
            <h3>Product Manager</h3>
          </div>
          <div className="filter-group">
            <div className="search-wrap">
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={selectedCategory}
              className="filter-select"
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <select
              value={sortBy}
              className="filter-select"
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="name">Sort: Name</option>
              <option value="price">Sort: Price</option>
              <option value="date">Sort: Date</option>
              <option value="rating">Sort: Rating</option>
            </select>

            <button
              className="submit-btn"
              style={{ marginLeft: 'auto' }}
              onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
            >
              <FontAwesomeIcon icon={faPlus} />
              Add Product
            </button>
          </div>
        </div>

        {/* Table Section */}
        <div className="table-section">
          {initialLoading ? (
            <div className="loading-text">Loading...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="no-items-text">No products found. Click "Add Product" to create one.</div>
          ) : (
            <div className="pm-table-container">
              <table className="pm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Vendor</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product._id}>
                      <td>
                        <div className="pm-title-cell">
                          <h4>{product.title}</h4>
                          <span className="pm-slug">/{product.slug}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: '13px', color: '#475569', textTransform: 'capitalize' }}>
                        {product.category}
                      </td>
                      <td>
                        <span className="pm-vendor-tag" style={{ background: getVendorColor(product.vendor) }}>
                          {product.vendor}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: '13px' }}>
                          <span style={{ fontWeight: 700, color: '#059669' }}>₹{product.discountedPrice}</span>
                          {product.originalPrice > product.discountedPrice && (
                            <span style={{ color: '#94a3b8', textDecoration: 'line-through', marginLeft: 6, fontSize: '12px' }}>
                              ₹{product.originalPrice}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`pm-status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                          <FontAwesomeIcon icon={product.isActive ? faCheck : faTimes} />
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="pm-actions">
                          <button
                            className="pm-action-btn edit"
                            onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            className="pm-action-btn delete"
                            onClick={() => { setProductToDelete(product); setIsDeleteModalOpen(true); }}
                            title="Delete"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          onSave={handleSaveProduct}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {/* Delete Confirm Modal */}
      {isDeleteModalOpen && (
        <DeleteModal
          product={productToDelete}
          onConfirm={confirmDelete}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
};

/* ---- Product Modal ---- */
interface ProductModalProps {
  product: Product | null;
  onSave: (data: Partial<Product>) => void;
  onClose: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onSave, onClose }) => {
  const [form, setForm] = useState<Partial<Product>>({
    title: '', slug: '', affiliateUrl: '', buyUrl: '', vendor: 'amazon',
    productType: 'affiliate', stock: 10, sellerName: 'TypeGear Official',
    sellerEmail: '', status: 'approved', brand: 'TypeGear',
    images: [''], originalPrice: 0, discountedPrice: 0,
    currency: 'INR', description: '', features: [''], category: 'keyboard',
    isActive: true, rating: 4.5, reviewCount: 50,
    tags: [], metaTitle: '', metaDescription: '', keywords: [],
    priority: 100, isFeatured: false,
  });

  const toSlug = (t: string) => t.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

  useEffect(() => {
    if (product) setForm(product);
  }, [product]);

  useEffect(() => {
    if (!product && form.title && !form.slug) {
      setForm(prev => ({ ...prev, slug: toSlug(form.title || '') }));
    }
  }, [form.title, product]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  const categories = [
    'keyboard','mouse','furniture','electronics','books',
    'accessories','stationery','cables','lighting','audio','storage'
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button type="button" className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} id="product-form">
            {/* Source Type Selector */}
            <div className="form-group full" style={{ background: '#eff6ff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
              <label style={{ color: '#1e40af', fontWeight: 700 }}>📦 Product Source Type (Requirement 3)</label>
              <select
                value={form.productType || 'affiliate'}
                onChange={(e) => setForm(p => ({ ...p, productType: e.target.value as any }))}
                style={{ marginTop: '4px', fontWeight: 600 }}
              >
                <option value="affiliate">🔗 Affiliate Link (Amazon / Flipkart / Meesho)</option>
                <option value="self">🏬 TypeGear Direct Self-Product</option>
                <option value="vendor">🏪 Third-Party Vendor Marketplace Product</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Product Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
                  required
                  placeholder="Enter product title"
                />
              </div>
              <div className="form-group">
                <label>Slug *</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm(p => ({ ...p, slug: toSlug(e.target.value) }))}
                  required
                  placeholder="product-slug"
                />
              </div>
            </div>

            {/* CONDITIONAL RENDERING BASED ON PRODUCT SOURCE TYPE */}
            {form.productType === 'affiliate' && (
              <div className="form-row">
                <div className="form-group flex-2">
                  <label>Affiliate Buy URL *</label>
                  <input
                    type="url"
                    value={form.affiliateUrl || form.buyUrl}
                    onChange={(e) => setForm(p => ({ ...p, affiliateUrl: e.target.value, buyUrl: e.target.value }))}
                    required
                    placeholder="https://amazon.in/dp/..."
                  />
                </div>
                <div className="form-group">
                  <label>Vendor Platform *</label>
                  <select
                    value={form.vendor}
                    onChange={(e) => setForm(p => ({ ...p, vendor: e.target.value as any }))}
                  >
                    <option value="amazon">Amazon</option>
                    <option value="flipkart">Flipkart</option>
                    <option value="meesho">Meesho</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {form.productType === 'self' && (
              <div className="form-row">
                <div className="form-group">
                  <label>Seller / Store Name</label>
                  <input
                    type="text"
                    value={form.sellerName || 'TypeGear Official'}
                    onChange={(e) => setForm(p => ({ ...p, sellerName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Inventory Stock Count *</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm(p => ({ ...p, stock: Number(e.target.value) }))}
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Brand Badge</label>
                  <input
                    type="text"
                    value={form.brand || 'TypeGear'}
                    onChange={(e) => setForm(p => ({ ...p, brand: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {form.productType === 'vendor' && (
              <div className="form-row">
                <div className="form-group">
                  <label>Vendor Shop Name *</label>
                  <input
                    type="text"
                    value={form.sellerName}
                    onChange={(e) => setForm(p => ({ ...p, sellerName: e.target.value }))}
                    required
                    placeholder="e.g. Keychron India Store"
                  />
                </div>
                <div className="form-group">
                  <label>Vendor Email</label>
                  <input
                    type="email"
                    value={form.sellerEmail}
                    onChange={(e) => setForm(p => ({ ...p, sellerEmail: e.target.value }))}
                    placeholder="vendor@shop.com"
                  />
                </div>
                <div className="form-group">
                  <label>Approval Status</label>
                  <select
                    value={form.status || 'pending'}
                    onChange={(e) => setForm(p => ({ ...p, status: e.target.value as any }))}
                  >
                    <option value="pending">⏳ Pending Review</option>
                    <option value="approved">✅ Approved &amp; Published</option>
                    <option value="rejected">❌ Rejected</option>
                  </select>
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm(p => ({ ...p, category: e.target.value }))}
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={form.images && form.images[0] ? form.images[0] : ''}
                  onChange={(e) => setForm(p => ({ ...p, images: [e.target.value] }))}
                  placeholder="/images/product.jpg or https://..."
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                rows={2}
                placeholder="Short product description"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Original MRP (₹) *</label>
                <input
                  type="number"
                  value={form.originalPrice}
                  onChange={(e) => setForm(p => ({ ...p, originalPrice: e.target.value === '' ? 0 : Number(e.target.value) }))}
                  required
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Offer Price (₹) *</label>
                <input
                  type="number"
                  value={form.discountedPrice}
                  onChange={(e) => setForm(p => ({ ...p, discountedPrice: e.target.value === '' ? 0 : Number(e.target.value) }))}
                  required
                  min="0"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Rating (0-5)</label>
                <input
                  type="number"
                  value={form.rating}
                  onChange={(e) => setForm(p => ({ ...p, rating: e.target.value === '' ? 0 : Number(e.target.value) }))}
                  min="0"
                  max="5"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label>Review Count</label>
                <input
                  type="number"
                  value={form.reviewCount}
                  onChange={(e) => setForm(p => ({ ...p, reviewCount: e.target.value === '' ? 0 : Number(e.target.value) }))}
                  min="0"
                />
              </div>
            </div>
          </form>
        </div>
        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
          <button type="submit" form="product-form" className="submit-btn">
            {product ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---- Delete Modal ---- */
interface DeleteModalProps {
  product: Product | null;
  onConfirm: () => void;
  onClose: () => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ product, onConfirm, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal delete-modal" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h2>Delete Product</h2>
        <button type="button" className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <p>Are you sure you want to delete <strong>"{product?.title}"</strong>?</p>
        <p>This action cannot be undone.</p>
      </div>
      <div className="modal-footer">
        <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
        <button type="button" className="submit-btn" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }} onClick={onConfirm}>
          Delete Product
        </button>
      </div>
    </div>
  </div>
);

export default ProductManager;
