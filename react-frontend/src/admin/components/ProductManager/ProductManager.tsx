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

  useEffect(() => {
    const load = async () => {
      try {
        const resp = await productAPI.getAllProducts();
        const items: Product[] = (resp.products || []).map((p: any) => ({ ...p, id: p._id }));
        setProducts(items);
        setFilteredProducts(items);
      } catch {
        setProducts([]);
        setFilteredProducts([]);
      }
    };
    load();
  }, []);

  useEffect(() => {
    let filtered = products.filter(p => {
      const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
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

      {/* Fixed Header */}
      <div className="pm-fixed-header">
        <div className="pm-page-header">
          <h1>Product Manager</h1>
          <p>Manage affiliate products, add new ones and track listings</p>
        </div>

        {/* Controls */}
        <div className="pm-controls">
          <div className="pm-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="pm-search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
            <option value="date">Sort: Date</option>
            <option value="rating">Sort: Rating</option>
          </select>

          <button className="pm-add-btn" onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>
            Add Product
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="pm-scrollable">
        {/* Table */}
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
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="pm-empty">No products found. Click "Add Product" to create one.</div>
                </td>
              </tr>
            ) : (
              filteredProducts.map(product => (
                <tr key={product._id}>
                  <td>
                    <div className="pm-title-cell">
                      <h4>{product.title}</h4>
                      <span className="pm-slug">/{product.slug}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '12px', color: '#475569', textTransform: 'capitalize' }}>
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
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>

      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          onSave={handleSaveProduct}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {isDeleteModalOpen && (
        <DeleteModal
          product={productToDelete}
          onConfirm={confirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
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
    title: '', slug: '', affiliateUrl: '', vendor: 'amazon',
    images: [''], originalPrice: '' as any, discountedPrice: '' as any,
    currency: 'INR', description: '', features: [''], category: 'keyboard',
    isActive: true, rating: '' as any, reviewCount: '' as any,
    tags: [], metaTitle: '', metaDescription: '', keywords: [],
    priority: 100, isFeatured: false,
  });

  const toSlug = (t: string) => t.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if (product) setForm(product);
  }, [product]);

  useEffect(() => {
    if (!product && form.title && !form.slug) {
      setForm(prev => ({ ...prev, slug: toSlug(form.title || '') }));
    }
  }, [form.title]);

  const set = (key: string, val: any) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave(form); };

  const categories = [
    'keyboard','mouse','furniture','electronics','books',
    'accessories','stationery','cables','lighting','audio','storage'
  ];

  return (
    <div className="pm-modal-overlay" onClick={onClose}>
      <div className="pm-modal" onClick={e => e.stopPropagation()}>

        <div className="pm-modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
        </div>

        <div className="pm-modal-body">
          <form onSubmit={handleSubmit} id="pm-product-form">
            <div className="pm-form-grid">

              {/* ── Section: Basic Info ── */}
              <div className="pm-form-group full">
                <span className="pm-section-label">Basic Info</span>
              </div>

              <div className="pm-form-group span2">
                <label>Product Title *</label>
                <input type="text" value={form.title} onChange={e => set('title', e.target.value)} required placeholder="Enter product title" />
              </div>

              <div className="pm-form-group">
                <label>Slug *</label>
                <input type="text" value={form.slug} onChange={e => set('slug', toSlug(e.target.value))} required placeholder="product-slug" />
                <span className="pm-hint">Auto-generated from title. Must be unique.</span>
              </div>

              <div className="pm-form-group full">
                <label>Affiliate URL *</label>
                <input type="url" value={form.affiliateUrl} onChange={e => set('affiliateUrl', e.target.value)} required placeholder="https://amazon.in/..." />
              </div>

              <div className="pm-form-group">
                <label>Vendor *</label>
                <select value={form.vendor} onChange={e => set('vendor', e.target.value)}>
                  <option value="amazon">Amazon</option>
                  <option value="flipkart">Flipkart</option>
                  <option value="meesho">Meesho</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="pm-form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => set('category', e.target.value)}>
                  {categories.map(c => (
                    <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div className="pm-form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2} placeholder="Short product description" />
              </div>

              {/* ── Section: Pricing ── */}
              <div className="pm-form-group full">
                <span className="pm-section-label">Pricing & Stats</span>
              </div>

              <div className="pm-form-group">
                <label>Original Price (₹) *</label>
                <input type="number" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value === '' ? '' : Number(e.target.value))} required min="0" />
              </div>

              <div className="pm-form-group">
                <label>Discounted Price (₹) *</label>
                <input type="number" value={form.discountedPrice} onChange={e => set('discountedPrice', e.target.value === '' ? '' : Number(e.target.value))} required min="0" />
              </div>

              <div className="pm-form-group">
                <label>Rating (0–5)</label>
                <input type="number" value={form.rating} onChange={e => set('rating', e.target.value === '' ? '' : Number(e.target.value))} min="0" max="5" step="0.1" />
              </div>

              <div className="pm-form-group">
                <label>Review Count</label>
                <input type="number" value={form.reviewCount} onChange={e => set('reviewCount', e.target.value === '' ? '' : Number(e.target.value))} min="0" />
              </div>

              <div className="pm-form-group">
                <label>Priority (1–1000)</label>
                <input type="number" value={form.priority || 100} onChange={e => set('priority', Number(e.target.value))} min="1" max="1000" />
                <span className="pm-hint">1 = highest priority</span>
              </div>

              <div className="pm-form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap', paddingTop: 18 }}>
                <label className="pm-checkbox-label">
                  <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} />
                  Active
                </label>
                <label className="pm-checkbox-label">
                  <input type="checkbox" checked={form.isFeatured || false} onChange={e => set('isFeatured', e.target.checked)} />
                  Featured
                </label>
              </div>

              {/* ── Section: Images ── */}
              <div className="pm-form-group full">
                <span className="pm-section-label">Images</span>
              </div>

              <div className="pm-form-group full">
                <label>Image URLs</label>
                {(form.images || ['']).map((src, i) => (
                  <div key={i} className="pm-image-row">
                    <span className="pm-drag-handle">⋮⋮</span>
                    <input
                      type="url"
                      value={src}
                      onChange={e => {
                        const imgs = [...(form.images || [])];
                        imgs[i] = e.target.value;
                        set('images', imgs);
                      }}
                      placeholder="https://..."
                    />
                    <button type="button" className="pm-remove-img"
                      onClick={() => set('images', (form.images || []).filter((_, idx) => idx !== i))}>×</button>
                    {src && (
                      <div className="pm-img-thumb">
                        <img src={src} alt={`img-${i}`} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      </div>
                    )}
                  </div>
                ))}
                <button type="button" className="pm-add-item-btn"
                  onClick={() => set('images', [...(form.images || []), ''])}>
                  <FontAwesomeIcon icon={faPlus} /> Add Image URL
                </button>
              </div>

              {/* Features */}
              <div className="pm-form-group full">
                <span className="pm-section-label">Features</span>
              </div>
              <div className="pm-form-group full">
                <label>Product Features</label>
                <div className="pm-list-items">
                  {(form.features || []).map((feat, i) => (
                    <div key={i} className="pm-list-item">
                      <input
                        type="text"
                        value={feat}
                        onChange={e => {
                          const f = [...(form.features || [])];
                          f[i] = e.target.value;
                          set('features', f);
                        }}
                        placeholder="Enter feature"
                      />
                      <button type="button" className="pm-remove-item"
                        onClick={() => set('features', (form.features || []).filter((_, idx) => idx !== i))}>×</button>
                    </div>
                  ))}
                  <button type="button" className="pm-add-item-btn"
                    onClick={() => set('features', [...(form.features || []), ''])}>
                    <FontAwesomeIcon icon={faPlus} /> Add Feature
                  </button>
                </div>
              </div>

              {/* SEO */}
              <div className="pm-form-group full">
                <label className="pm-section-label">SEO Settings</label>
              </div>

              <div className="pm-form-group">
                <label>Meta Title</label>
                <input type="text" value={form.metaTitle || ''} onChange={e => set('metaTitle', e.target.value)} placeholder="SEO title" maxLength={60} />
                <span className="pm-hint">Max 60 chars. Defaults to product title.</span>
              </div>

              <div className="pm-form-group">
                <label>Meta Description</label>
                <textarea value={form.metaDescription || ''} onChange={e => set('metaDescription', e.target.value)} placeholder="SEO description" rows={2} maxLength={160} />
                <span className="pm-hint">Max 160 chars.</span>
              </div>

              <div className="pm-form-group full">
                <label>Keywords</label>
                <div className="pm-list-items">
                  {(form.keywords || []).map((kw, i) => (
                    <div key={i} className="pm-list-item">
                      <input
                        type="text"
                        value={kw}
                        onChange={e => {
                          const k = [...(form.keywords || [])];
                          k[i] = e.target.value;
                          set('keywords', k);
                        }}
                        placeholder="Enter keyword"
                      />
                      <button type="button" className="pm-remove-item"
                        onClick={() => set('keywords', (form.keywords || []).filter((_, idx) => idx !== i))}>×</button>
                    </div>
                  ))}
                  <button type="button" className="pm-add-item-btn"
                    onClick={() => set('keywords', [...(form.keywords || []), ''])}>
                    <FontAwesomeIcon icon={faPlus} /> Add Keyword
                  </button>
                </div>
              </div>

            </div>
          </form>
        </div>

        <div className="pm-modal-footer">
          <button type="button" className="pm-btn-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" form="pm-product-form" className="pm-btn-save">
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
  onCancel: () => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ product, onConfirm, onCancel }) => (
  <div className="pm-modal-overlay" onClick={onCancel}>
    <div className="pm-delete-modal" onClick={e => e.stopPropagation()}>
      <div className="pm-modal-header">
        <h2>Delete Product</h2>
      </div>
      <div className="pm-delete-body">
        <p>Are you sure you want to delete <strong>"{product?.title}"</strong>?</p>
        <p>This action cannot be undone.</p>
      </div>
      <div className="pm-modal-footer">
        <button className="pm-btn-cancel" onClick={onCancel}>Cancel</button>
        <button className="pm-btn-delete" onClick={onConfirm}>Delete Product</button>
      </div>
    </div>
  </div>
);

export default ProductManager;
