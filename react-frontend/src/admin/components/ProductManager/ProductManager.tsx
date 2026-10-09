import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrash,
  faSearch,
  faCheck,
  faTimes,
  faUpload,
  faLink,
  faImage,
  faVideo,
  faList,
  faCog,
  faTag,
  faBox,
  faDollarSign,
  faArrowLeft,
  faSave,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons';
import { Product, detectAffiliateVendor } from '../../../types/Product';
import { productAPI } from '../../../services/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { submitDeleteRequest } from '../../utils/contentDeletion';
import './ProductManager.css';

const ProductManager: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'date' | 'rating'>('name');

  // Page View Mode: 'list' for table list, 'form' for full-page add/edit form
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setInitialLoading(true);
      try {
        // Admin list includes hidden, pending and rejected products; the public
        // endpoint used here before dropped a product the moment it was hidden.
        const resp = await productAPI.getAdminProducts(getAccessToken() || '');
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
      const needle = searchTerm.toLowerCase();
      const matchSearch =
        (p.title || '').toLowerCase().includes(needle) ||
        (p.description || '').toLowerCase().includes(needle) ||
        (p.sellerName || '').toLowerCase().includes(needle);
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

    // Empty rows are dropped; the server validates everything else and
    // answers with the first problem in plain words.
    if (payload.images) {
      payload.images = payload.images.filter((img: string) => img && img.trim() !== '');
    }
    if (payload.features) {
      payload.features = payload.features.filter((f: string) => f && f.trim() !== '');
    }

    setSaving(true);
    setFormError(null);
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
      setViewMode('list');
      setEditingProduct(null);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (prod: Product) => {
    const token = getAccessToken() || '';
    try {
      const updated = await productAPI.updateProduct(prod._id, { isActive: !prod.isActive }, token);
      setProducts(prev => prev.map(p => p._id === prod._id ? updated : p));
      setFilteredProducts(prev => prev.map(p => p._id === prod._id ? updated : p));
      setError(null);
    } catch (err: any) {
      setError(`"${prod.title}": ${err.message || 'could not change visibility'}`);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      const token = getAccessToken() || '';
      if (superAdmin) {
        await productAPI.deleteProduct(productToDelete._id, token);
        setProducts(products.filter(p => p._id !== productToDelete._id));
        setFilteredProducts(filteredProducts.filter(p => p._id !== productToDelete._id));
      } else {
        await submitDeleteRequest({
          type: 'product',
          itemId: productToDelete._id,
          itemName: productToDelete.title || 'Product'
        });
        alert('Deletion request sent to Super Admin');
      }
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete product');
    } finally {
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isDeletingBulk, setIsDeletingBulk] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [isCategoryDropOpen, setIsCategoryDropOpen] = useState(false);
  const [catSearchText, setCatSearchText] = useState('');

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsCategoryDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBulkDeleteProducts = async () => {
    if (selectedProductIds.length === 0) return;
    if (!superAdmin) {
      setError('Bulk delete is Super Admin only. Request deletion on a single product.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete ${selectedProductIds.length} selected product(s)?`)) return;

    setIsDeletingBulk(true);
    try {
      const token = getAccessToken() || '';
      for (const id of selectedProductIds) {
        await productAPI.deleteProduct(id, token);
      }
      setProducts(prev => prev.filter(p => !selectedProductIds.includes(p._id)));
      setFilteredProducts(prev => prev.filter(p => !selectedProductIds.includes(p._id)));
      setSelectedProductIds([]);
    } catch (err: any) {
      setError(err.message || 'Failed to delete products');
    } finally {
      setIsDeletingBulk(false);
    }
  };

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'keyboard', name: 'Keyboards' },
    { id: 'mouse', name: 'Mouse & Mousepads' },
    { id: 'laptop', name: 'Laptops' },
    { id: 'wrist-rest', name: 'Wrist Rests' },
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

  const pageSizeOptions = [5, 10, 20, 50, 100];
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentProducts = filteredProducts.slice(startIndex, startIndex + pageSize);
  const allCurrentSelected = currentProducts.length > 0 && currentProducts.every(p => selectedProductIds.includes(p._id));

  const handleSelectAllProducts = () => {
    if (allCurrentSelected) {
      setSelectedProductIds(prev => prev.filter(id => !currentProducts.some(p => p._id === id)));
    } else {
      const idSet = new Set([...selectedProductIds, ...currentProducts.map(p => p._id)]);
      setSelectedProductIds(Array.from(idSet));
    }
  };

  return (
    <div className="product-manager">
      {viewMode === 'list' ? (
        <>
          {/* Unified Fixed Header Card */}
          <div className="product-manager-fixed-header">
            <div className="product-manager-header-row">
              <div className="product-manager-header-left">
                <div className="section-title-icon-blue">
                  <FontAwesomeIcon icon={faBox} />
                </div>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0f172a' }}>
                    Product Manager ({products.length})
                  </h2>
                  <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                    Manage store products, affiliate items, inventory, and pricing
                  </p>
                </div>
              </div>

              <div className="product-manager-header-right" style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'nowrap' }}>
                {/* 1. Page Size Selector (Leftmost) */}
                <div className="header-control-item">
                  <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                    Show Products
                  </label>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="page-size-select-btn"
                    style={{ height: '32px', padding: '0 8px', fontSize: '12px', fontWeight: 400, cursor: 'pointer', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' }}
                    title="Products per page"
                  >
                    {pageSizeOptions.map(size => (
                      <option key={size} value={size}>
                        {size} per page
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Category Dropdown */}
                <div className="header-control-item">
                  <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                    Category Filter
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{
                      height: '32px',
                      padding: '0 10px',
                      fontSize: '12px',
                      fontWeight: 400,
                      cursor: 'pointer',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#0f172a',
                      fontFamily: "'Roboto Serif', serif"
                    }}
                  >
                    <option value="all">All Categories</option>
                    {categories.filter(c => c.id !== 'all').map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* 3. Sort Dropdown */}
                <div className="header-control-item">
                  <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="page-size-select-btn"
                    style={{ height: '32px', padding: '0 8px', fontSize: '12px', fontWeight: 400, cursor: 'pointer', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' }}
                  >
                    <option value="name">Sort: Name</option>
                    <option value="price">Sort: Price</option>
                    <option value="date">Sort: Date</option>
                    <option value="rating">Sort: Rating</option>
                  </select>
                </div>

                {/* 4. Add Product Button */}
                <div className="header-control-item">
                  <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                    Action
                  </label>
                  <button
                    onClick={() => { setEditingProduct(null); setViewMode('form'); }}
                    className="add-product-btn-header"
                    style={{ height: '32px', fontSize: '12px', fontWeight: 400 }}
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    Add Product
                  </button>
                </div>

                {/* 5. Delete Selected Button (ALWAYS SHOWN) */}
                <div className="header-control-item">
                  <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                    Action
                  </label>
                  <button
                    onClick={handleBulkDeleteProducts}
                    disabled={selectedProductIds.length === 0 || isDeletingBulk}
                    className="delete-btn-header"
                    style={{
                      height: '32px',
                      fontSize: '12px',
                      background: selectedProductIds.length > 0 ? '#ef4444' : '#f1f5f9',
                      color: selectedProductIds.length > 0 ? '#ffffff' : '#94a3b8',
                      border: selectedProductIds.length > 0 ? '1px solid #ef4444' : '1px solid #cbd5e1',
                      borderRadius: '6px',
                      padding: '0 12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 400,
                      cursor: selectedProductIds.length > 0 ? 'pointer' : 'not-allowed'
                    }}
                    title="Delete Selected Products"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                    {isDeletingBulk ? 'Deleting...' : `Delete Selected ${selectedProductIds.length > 0 ? `(${selectedProductIds.length})` : ''}`}
                  </button>
                </div>
              </div>
            </div>

            {/* Selected Category Pill Display */}
            {selectedCategory !== 'all' && (
              <div className="selected-categories-pills" style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span
                  className="category-pill"
                  style={{
                    background: '#eff6ff',
                    color: '#1e3a8a',
                    border: '1px solid #bfdbfe',
                    padding: '3px 10px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 500
                  }}
                >
                  Category: {categories.find(c => c.id === selectedCategory)?.name || selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#dc2626',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      padding: 0,
                      fontSize: '11px',
                      lineHeight: 1
                    }}
                  >
                    ×
                  </button>
                </span>
              </div>
            )}
          </div>

          {/* Unified Scrollable Content Card */}
          <div className="product-manager-scrollable-content">
            {error && <div className="error-message" style={{ marginBottom: '12px', color: '#dc2626', fontSize: '13px' }}>{error}</div>}

            {/* Search Input */}
            <div style={{ marginBottom: '16px', position: 'relative' }}>
              <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '14px' }} />
              <input
                type="text"
                placeholder="Search products by title, description, or category..."
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  fontFamily: "'Roboto Serif', serif",
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Product Table */}
            {initialLoading ? (
              <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>Loading products...</div>
            ) : filteredProducts.length === 0 ? (
              <div style={{ padding: '30px', textAlign: 'center', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                No products found. Click "Add Product" to create one.
              </div>
            ) : (
              <>
                <div className="pm-table-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', background: '#ffffff' }}>
                  <table className="pm-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                        <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
                            <button
                              type="button"
                              onClick={handleSelectAllProducts}
                              style={{
                                cursor: 'pointer',
                                fontSize: '11px',
                                fontWeight: 500,
                                color: '#1e3a8a',
                                background: '#eff6ff',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                border: '1px solid #bfdbfe'
                              }}
                            >
                              {allCurrentSelected ? 'Deselect All' : 'Select All'}
                            </button>
                            <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>Product Title & Details</span>
                          </div>
                        </th>
                        <th style={{ width: '90px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentProducts.map(product => {
                        const isChecked = selectedProductIds.includes(product._id);
                        return (
                          <tr key={product._id} style={{ background: isChecked ? '#eff6ff' : undefined }}>
                            <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '22px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    setSelectedProductIds(prev =>
                                      prev.includes(product._id) ? prev.filter(id => id !== product._id) : [...prev, product._id]
                                    );
                                  }}
                                  style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb', flexShrink: 0 }}
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                  <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#0f172a', flexShrink: 0 }}>
                                    {product.title}
                                  </span>
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleActive(product);
                                    }}
                                    style={{
                                      cursor: 'pointer',
                                      fontSize: '11px',
                                      padding: '2px 7px',
                                      borderRadius: '4px',
                                      background: product.isActive ? '#f0fdf4' : '#fef2f2',
                                      color: product.isActive ? '#166534' : '#dc2626',
                                      border: product.isActive ? '1px solid #bbf7d0' : '1px solid #fecaca',
                                      fontWeight: 600,
                                      flexShrink: 0,
                                      userSelect: 'none'
                                    }}
                                    title="Click to toggle Active / Inactive status"
                                  >
                                    {product.isActive ? '✅ Active' : '❌ Inactive'}
                                  </span>
                                  <span className={`pm-type-badge pm-type-${product.productType || 'affiliate'}`}>
                                    {product.productType === 'self' ? 'TypeGear stock' : product.productType === 'vendor' ? `Seller: ${product.sellerName || '—'}` : (product.vendor === 'flipkart' ? 'Flipkart link' : product.vendor === 'amazon' ? 'Amazon link' : 'Partner link')}
                                  </span>
                                  {product.status && product.status !== 'approved' && (
                                    <span className={`pm-status-badge pm-status-${product.status}`}>{product.status === 'pending' ? 'Pending review' : 'Rejected'}</span>
                                  )}
                                  {product.productType !== 'affiliate' && (
                                    <span className={`pm-stock-badge${(product.stock || 0) < 1 ? ' is-out' : ''}`}>Stock {product.stock || 0}</span>
                                  )}
                                  {(product.images || []).every((img: string) => /Main_LOGO/.test(img)) && (
                                    <span className="pm-status-badge pm-status-pending">No photo</span>
                                  )}
                                  <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                  <span style={{ color: '#059669', fontWeight: 600, fontSize: '13px', flexShrink: 0 }}>
                                    ₹{product.discountedPrice}
                                  </span>
                                  <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                  <span style={{ color: '#64748b', fontSize: '12.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                    {product.description || `Category: ${product.category}`}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="pm-actions-cell" style={{ textAlign: 'center', padding: '10px 16px', width: '90px' }}>
                              <button
                                className="edit-btn"
                                onClick={() => { setEditingProduct(product); setViewMode('form'); }}
                                title="Edit Product"
                              >
                                <FontAwesomeIcon icon={faEdit} /> Edit
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                      Showing {startIndex + 1}-{Math.min(startIndex + pageSize, filteredProducts.length)} of {filteredProducts.length} products
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                      >
                        «
                      </button>
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                      >
                        ‹
                      </button>
                      <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: 500, padding: '0 6px' }}>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                      >
                        ›
                      </button>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                      >
                        »
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        /* ── VIEW MODE 2: UNIFIED SINGLE CARD INLINE PRODUCT FORM ── */
        <ProductFormPage
          product={editingProduct}
          onSave={handleSaveProduct}
          onCancel={() => { setViewMode('list'); setEditingProduct(null); setFormError(null); }}
          saveError={formError}
          saving={saving}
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

/* ---- Inline Full-Page Product Form ---- */
interface ProductFormPageProps {
  product: Product | null;
  onSave: (data: Partial<Product>) => void;
  onCancel: () => void;
  saveError?: string | null;
  saving?: boolean;
}

const PRODUCT_TYPES: { id: 'affiliate' | 'self' | 'vendor'; title: string; desc: string }[] = [
  { id: 'affiliate', title: 'Partner link (Amazon / Flipkart)', desc: 'Buyer orders on the partner site through your affiliate link. You earn commission; no stock or delivery here.' },
  { id: 'self', title: 'TypeGear stock', desc: 'Your own product. Buyer adds it to the cart and pays here; you ship it. Stock goes down with every order.' },
  { id: 'vendor', title: 'Local seller', desc: 'A local shop’s product sold through your cart. You collect the order; the seller’s contact stays private.' }
];

const ProductFormPage: React.FC<ProductFormPageProps> = ({ product, onSave, onCancel, saveError, saving }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'media' | 'pricing' | 'details' | 'seo'>('general');
  const [form, setForm] = useState<Partial<Product>>({
    title: '', slug: '', affiliateUrl: '', buyUrl: '', vendor: 'amazon',
    productType: 'affiliate', stock: 0, sellerName: '',
    sellerEmail: '', sellerPhone: '', status: 'approved', brand: '',
    images: [''], originalPrice: 0, discountedPrice: 0,
    currency: 'INR', description: '', features: [''], specs: {}, category: 'keyboard',
    isActive: true, rating: 0, reviewCount: 0,
    tags: [], metaTitle: '', metaDescription: '', keywords: [],
    priority: 100, isFeatured: false, stockStatus: 'in-stock'
  });

  const [demoVideoUrl, setDemoVideoUrl] = useState('');
  const [previewLightboxUrl, setPreviewLightboxUrl] = useState<string | null>(null);
  const [specList, setSpecList] = useState<{ key: string; value: string }[]>([
    { key: '', value: '' }
  ]);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const toSlug = (t: string) => t.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

  useEffect(() => {
    if (product) {
      setForm(product);
      if (product.specs) {
        const entries = Object.entries(product.specs).map(([key, value]) => ({ key, value: String(value) }));
        if (entries.length > 0) setSpecList(entries);
      }
      setDemoVideoUrl(product.demoVideoUrl || '');
    }
  }, [product]);

  useEffect(() => {
    if (!product && form.title && !form.slug) {
      setForm(prev => ({ ...prev, slug: toSlug(form.title || '') }));
    }
  }, [form.title, product]);

  const handleImageChange = (index: number, value: string) => {
    const newImages = [...(form.images || [''])];
    newImages[index] = value;
    setForm(prev => ({ ...prev, images: newImages }));
  };

  const handleImageFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Photo is larger than 5 MB.');
      return;
    }
    setUploadError(null);
    setUploadingIndex(index);
    try {
      const { url } = await productAPI.uploadImage(file, getAccessToken() || '');
      handleImageChange(index, url);
    } catch (err: any) {
      setUploadError(err.message || 'Photo upload failed');
    } finally {
      setUploadingIndex(null);
    }
  };

  const addImageField = () => {
    setForm(prev => ({ ...prev, images: [...(prev.images || []), ''] }));
  };

  const removeImageField = (index: number) => {
    const newImages = (form.images || []).filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, images: newImages.length > 0 ? newImages : [''] }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeats = [...(form.features || [''])];
    newFeats[index] = value;
    setForm(prev => ({ ...prev, features: newFeats }));
  };

  const addFeatureField = () => {
    setForm(prev => ({ ...prev, features: [...(prev.features || []), ''] }));
  };

  const removeFeatureField = (index: number) => {
    const newFeats = (form.features || []).filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, features: newFeats.length > 0 ? newFeats : [''] }));
  };

  const handleSpecChange = (index: number, field: 'key' | 'value', val: string) => {
    const newSpecs = [...specList];
    newSpecs[index][field] = val;
    setSpecList(newSpecs);
  };

  const addSpecField = () => {
    setSpecList([...specList, { key: '', value: '' }]);
  };

  const removeSpecField = (index: number) => {
    setSpecList(specList.filter((_, i) => i !== index));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // JS-level validation (works from any tab)
    if (!form.title || !form.title.trim()) {
      alert('Product Title is required. Please fill in the Basic & Source tab.');
      setActiveTab('general');
      return;
    }
    if (!form.slug || !form.slug.trim()) {
      alert('URL Slug is required. Please fill in the Basic & Source tab.');
      setActiveTab('general');
      return;
    }
    if (form.productType === 'affiliate' && !form.affiliateUrl && !form.buyUrl) {
      alert('Affiliate link is required for a partner product.');
      setActiveTab('general');
      return;
    }
    if (form.productType === 'vendor' && !(form.sellerName || '').trim()) {
      alert('Seller name is required for a local seller product.');
      setActiveTab('general');
      return;
    }
    if (Number(form.discountedPrice) > Number(form.originalPrice)) {
      alert('Offer price cannot be more than M.R.P.');
      setActiveTab('pricing');
      return;
    }

    const specsObj: Record<string, string> = {};
    specList.forEach(item => {
      if (item.key.trim()) {
        specsObj[item.key.trim()] = item.value.trim();
      }
    });

    // Always send the video field so clearing it actually removes the video.
    onSave({
      ...form,
      specs: specsObj,
      demoVideoUrl: demoVideoUrl.trim()
    } as any);
  };

  const categories = [
    { id: 'keyboard', name: 'Keyboards' },
    { id: 'mouse', name: 'Mouse & Mousepads' },
    { id: 'laptop', name: 'Laptops' },
    { id: 'wrist-rest', name: 'Wrist Rests' },
    { id: 'furniture', name: 'Furniture & Chairs' },
    { id: 'electronics', name: 'Electronics & Monitors' },
    { id: 'books', name: 'Books & Study Material' },
    { id: 'accessories', name: 'Accessories' },
    { id: 'stationery', name: 'Stationery' },
    { id: 'cables', name: 'Cables & Connectors' },
    { id: 'lighting', name: 'Desk Lighting' },
    { id: 'audio', name: 'Audio & Headphones' },
    { id: 'storage', name: 'Storage Solutions' }
  ];

  return (
    <div className="product-manager">

      {/* 1. FIXED HEADER CARD — Matching AddPassage & ViewPassages */}
      <div className="product-manager-fixed-header">
        <div className="product-manager-header-row">
          <div className="product-manager-header-left">
            <div className="section-title-icon-blue">
              <FontAwesomeIcon icon={product ? faEdit : faPlus} />
            </div>
            <div className="pm-form-title-lockup">
              <h3>{product ? 'Edit Product Details' : 'Add New Product'}</h3>
              <p>Configure all fields for store listing and product detail page</p>
            </div>
          </div>

          <div className="product-manager-header-right" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleSubmit()}
              className="add-product-btn-header"
              disabled={saving}
            >
              <FontAwesomeIcon icon={faSave} />
              {saving ? 'Saving…' : product ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. SCROLLABLE FORM CONTENT CARD — Matching AddPassage & ViewPassages */}
      <div className="product-manager-scrollable-content">

        {/* Integrated Tabs Navigation */}
        <div className="pm-integrated-tabs">
          <button
            type="button"
            className={`pm-page-tab ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            <FontAwesomeIcon icon={faBox} />
            <span>1. Basic &amp; Source</span>
          </button>
          <button
            type="button"
            className={`pm-page-tab ${activeTab === 'media' ? 'active' : ''}`}
            onClick={() => setActiveTab('media')}
          >
            <FontAwesomeIcon icon={faImage} />
            <span>2. Images &amp; Video ({(form.images || []).length})</span>
          </button>
          <button
            type="button"
            className={`pm-page-tab ${activeTab === 'pricing' ? 'active' : ''}`}
            onClick={() => setActiveTab('pricing')}
          >
            <FontAwesomeIcon icon={faDollarSign} />
            <span>3. Pricing &amp; Offers</span>
          </button>
          <button
            type="button"
            className={`pm-page-tab ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            <FontAwesomeIcon icon={faList} />
            <span>4. Overview, Features &amp; Specs</span>
          </button>
          <button
            type="button"
            className={`pm-page-tab ${activeTab === 'seo' ? 'active' : ''}`}
            onClick={() => setActiveTab('seo')}
          >
            <FontAwesomeIcon icon={faCog} />
            <span>5. SEO &amp; Status</span>
          </button>
        </div>

        {saveError && (
          <div className="pm-form-error" role="alert">
            <strong>Not saved:</strong> {saveError}
          </div>
        )}

        {/* 3. Integrated Form Body */}
        <div className="pm-integrated-form-body">
          <form onSubmit={handleSubmit} id="product-form-page">

            {/* ── TAB 1: BASIC & SOURCE ── */}
            {activeTab === 'general' && (
              <div className="form-tab-pane">

                <div className="pm-type-cards" role="radiogroup" aria-label="How this product is sold">
                  {PRODUCT_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      role="radio"
                      aria-checked={(form.productType || 'affiliate') === t.id}
                      className={`pm-type-card${(form.productType || 'affiliate') === t.id ? ' is-active' : ''}`}
                      onClick={() => setForm(p => ({
                        ...p,
                        productType: t.id,
                        sellerName: t.id === 'self' ? (p.sellerName || 'TypeGear') : t.id === 'vendor' ? (p.sellerName === 'TypeGear' ? '' : p.sellerName) : p.sellerName,
                        brand: t.id === 'self' ? (p.brand || 'TypeGear') : p.brand
                      }))}
                    >
                      <strong>{t.title}</strong>
                      <span>{t.desc}</span>
                    </button>
                  ))}
                </div>

                {/* 2-Column Horizontal Grid */}
                <div className="form-grid-2col">
                  <div className="form-group">
                    <label>Product Title *</label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Redragon K552 Mechanical Keyboard"
                    />
                  </div>
                  <div className="form-group">
                    <label>URL Slug *</label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => setForm(p => ({ ...p, slug: toSlug(e.target.value) }))}
                      placeholder="redragon-k552-keyboard"
                    />
                  </div>

                  {/* Conditional Source Fields inside Grid */}
                  {form.productType === 'affiliate' && (
                    <>
                      <div className="form-group affiliate-url-group">
                        <label>Affiliate link *</label>
                        <input
                          type="text"
                          value={form.affiliateUrl || form.buyUrl}
                          onChange={(e) => {
                            const affiliateUrl = e.target.value.trim();
                            const detected = detectAffiliateVendor(affiliateUrl);
                            setForm(p => ({
                              ...p,
                              affiliateUrl,
                              buyUrl: affiliateUrl,
                              // A full link decides the shop (Pepperfry, Vijay Sales... are "other").
                              vendor: /^https:\/\/[^\s/]+\.[^\s/]+/i.test(affiliateUrl) ? detected : p.vendor
                            }));
                          }}
                          placeholder="Amazon SiteStripe Full Link, or CueLinks Link Kit URL"
                        />
                        <p className="form-hint">
                          Amazon: paste SiteStripe <strong>Full Link</strong> from amazon.in (must include <code>/dp/ASIN</code> and <code>tag=typinghuboffi-21</code>).
                          Flipkart and other sites: generate the URL in CueLinks Link Kit, then paste the <code>linksredirect.com</code> / <code>clnk.in</code> result here.
                          Do not paste <code>amzn.to</code>, <code>link.amazon.in</code>, or a raw Flipkart URL.
                        </p>
                      </div>
                      <div className="form-group">
                        <label>Vendor Platform *</label>
                        <select
                          value={form.vendor}
                          onChange={(e) => setForm(p => ({ ...p, vendor: e.target.value as any }))}
                        >
                          <option value="amazon">Amazon</option>
                          <option value="flipkart">Flipkart</option>
                          <option value="other">Other Marketplace</option>
                        </select>
                      </div>
                    </>
                  )}

                  {(form.productType === 'self' || form.productType === 'vendor') && (
                    <>
                      <div className="form-group">
                        <label>{form.productType === 'vendor' ? 'Seller / shop name *' : 'Sold by'}</label>
                        <input
                          type="text"
                          value={form.sellerName || ''}
                          placeholder={form.productType === 'vendor' ? 'e.g. Sharma Computers, Laxmi Nagar' : 'TypeGear'}
                          onChange={(e) => setForm(p => ({ ...p, sellerName: e.target.value }))}
                        />
                        <p className="form-hint">Shown to buyers on the product page and in the cart.</p>
                      </div>
                      {form.productType === 'vendor' && (
                        <>
                          <div className="form-group">
                            <label>Seller mobile (private)</label>
                            <input
                              type="tel"
                              value={form.sellerPhone || ''}
                              placeholder="10-digit mobile"
                              onChange={(e) => setForm(p => ({ ...p, sellerPhone: e.target.value }))}
                            />
                            <p className="form-hint">Only for the admin team to arrange dispatch. Never shown to buyers.</p>
                          </div>
                          <div className="form-group">
                            <label>Seller email (private)</label>
                            <input
                              type="email"
                              value={form.sellerEmail || ''}
                              placeholder="shop@example.com"
                              onChange={(e) => setForm(p => ({ ...p, sellerEmail: e.target.value }))}
                            />
                          </div>
                        </>
                      )}
                      <div className="form-group">
                        <label>Units in stock *</label>
                        <input
                          type="number"
                          value={form.stock === undefined || form.stock === null ? '' : form.stock}
                          onChange={(e) => setForm(p => ({ ...p, stock: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                          min="0"
                        />
                      </div>
                    </>
                  )}

                  <div className="form-group">
                    <label>Brand</label>
                    <input
                      type="text"
                      value={form.brand || ''}
                      placeholder="e.g. Logitech, Dell, TVS"
                      onChange={(e) => setForm(p => ({ ...p, brand: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm(p => ({ ...p, category: e.target.value }))}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Stock Status</label>
                    <select
                      value={form.stockStatus || 'in-stock'}
                      onChange={(e) => setForm(p => ({ ...p, stockStatus: e.target.value as any }))}
                    >
                      <option value="in-stock">Available</option>
                      <option value="out-of-stock">Out of stock (hide Add to cart)</option>
                      <option value="limited">Limited</option>
                    </select>
                  </div>

                  {form.productType === 'affiliate' && (<>
                  <div className="form-group">
                    <label>Rating on Amazon / Flipkart (optional)</label>
                    <input
                      type="number"
                      value={form.rating === undefined || form.rating === null ? '' : form.rating}
                      onChange={(e) => setForm(p => ({ ...p, rating: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                      min="0"
                      max="5"
                      step="0.1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Number of ratings on that listing</label>
                    <input
                      type="number"
                      value={form.reviewCount === undefined || form.reviewCount === null ? '' : form.reviewCount}
                      onChange={(e) => setForm(p => ({ ...p, reviewCount: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                      min="0"
                    />
                    <p className="form-hint">Copy both from the listing. The rating is shown only when this count is above 0.</p>
                  </div>
                  </>)}
                </div>

              </div>
            )}

            {/* ── TAB 2: MEDIA GALLERY & OPTIONAL VIDEO ── */}
            {activeTab === 'media' && (
              <div className="form-tab-pane">

                <div className="pm-media-section-head">
                  <h4>Product Media Gallery &amp; Demo Video</h4>
                  <p>Upload JPG, PNG or WebP photos (max 5 MB each) or paste an https:// image link. The first photo is the main one.</p>
                  {uploadError && <p className="pm-upload-error">{uploadError}</p>}
                </div>

                <div className="pm-images-manager-list">
                  {(form.images || ['']).map((imgUrl, index) => (
                    <div key={index} className="pm-image-item-box">
                      <div
                        className="pm-img-preview-thumb"
                        onClick={() => imgUrl && setPreviewLightboxUrl(imgUrl)}
                        style={{ cursor: imgUrl ? 'pointer' : 'default' }}
                        title={imgUrl ? 'Click to enlarge image' : ''}
                      >
                        {imgUrl ? (
                          <img src={imgUrl} alt={`Preview ${index}`} onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }} />
                        ) : (
                          <span style={{ fontSize: '10px', color: '#94a3b8' }}>No Image</span>
                        )}
                      </div>

                      <div className="pm-img-inputs-col">
                        <div className="pm-img-input-label">
                          <strong>{index === 0 ? 'Main Product Photo (Required)' : `Gallery Photo #${index + 1}`}</strong>
                        </div>

                        <div className="pm-img-field-row">
                          <input
                            type="text"
                            value={imgUrl}
                            onChange={(e) => handleImageChange(index, e.target.value)}
                            placeholder="Paste image URL (https://...)"
                            className="pm-url-input"
                          />

                          <label className="pm-upload-btn-label">
                            <FontAwesomeIcon icon={faUpload} />
                            <span>{uploadingIndex === index ? 'Uploading…' : 'Upload photo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              style={{ display: 'none' }}
                              disabled={uploadingIndex !== null}
                              onChange={(e) => handleImageFileUpload(index, e)}
                            />
                          </label>

                          {index > 0 && (
                            <button
                              type="button"
                              className="pm-remove-img-btn"
                              onClick={() => removeImageField(index)}
                              title="Remove Image"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="pm-add-row-btn"
                  onClick={addImageField}
                  style={{ marginTop: '12px' }}
                >
                  <FontAwesomeIcon icon={faPlus} />
                  Add Additional Gallery Image
                </button>

                <div className="form-group" style={{ marginTop: '20px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px 16px' }}>
                  <label style={{ fontWeight: 600, fontSize: '13px', color: '#1e3a8a', marginBottom: '10px', display: 'block' }}>
                    Demo video link (optional)
                  </label>

                  {/* Row 1: Full-width URL input */}
                  <input
                    type="text"
                    value={demoVideoUrl}
                    onChange={(e) => setDemoVideoUrl(e.target.value)}
                    placeholder="YouTube link, or an https:// .mp4 / .webm file"
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '0 12px',
                      fontSize: '13px',
                      border: '1px solid #cbd5e1',
                      borderRadius: '6px',
                      background: '#ffffff',
                      color: '#0f172a',
                      boxSizing: 'border-box',
                      marginBottom: '10px',
                      display: 'block'
                    }}
                  />

                  <p className="form-hint" style={{ margin: 0 }}>
                    Shown as a “Video” button under the photos. Large video files are not uploaded here; put the video on YouTube and paste the link.
                  </p>
                </div>


              </div>
            )}

            {/* ── TAB 3: PRICING & OFFERS ── */}
            {activeTab === 'pricing' && (
              <div className="form-tab-pane">

                <div className="form-grid-2col">
                  <div className="form-group">
                    <label>Original M.R.P. (₹) *</label>
                    <input
                      type="number"
                      value={form.originalPrice === undefined || form.originalPrice === null || form.originalPrice === 0 ? '' : form.originalPrice}
                      onChange={(e) => setForm(p => ({ ...p, originalPrice: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                      required
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Offer Price (₹) *</label>
                    <input
                      type="number"
                      value={form.discountedPrice === undefined || form.discountedPrice === null || form.discountedPrice === 0 ? '' : form.discountedPrice}
                      onChange={(e) => setForm(p => ({ ...p, discountedPrice: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                      required
                      min="0"
                    />
                  </div>


                </div>

                {form.originalPrice && form.discountedPrice && Number(form.originalPrice) > Number(form.discountedPrice) ? (
                  <div className="pm-savings-summary-card" style={{ marginTop: '12px' }}>
                    <div>
                      <span>Calculated Discount:</span>
                      <strong>-{Math.round(((Number(form.originalPrice) - Number(form.discountedPrice)) / Number(form.originalPrice)) * 100)}% OFF</strong>
                    </div>
                    <div>
                      <span>Customer Savings:</span>
                      <strong>₹{(Number(form.originalPrice) - Number(form.discountedPrice)).toLocaleString()} Saved</strong>
                    </div>
                  </div>
                ) : null}

                {form.productType === 'affiliate' ? (
                  <p className="form-hint" style={{ marginTop: '12px' }}>
                    Enter the price shown on the partner listing today. Buyers see “Price on Amazon/Flipkart may change”.
                  </p>
                ) : (
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '10px 14px', marginTop: '12px' }}>
                  <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#1e3a8a', margin: '0 0 8px 0', display: 'block', fontFamily: "'Roboto Serif', serif" }}>
                    Coupon code for this product (optional)
                  </label>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>1. Coupon Code</label>
                      <input
                        type="text"
                        value={form.couponCode || ''}
                        onChange={(e) => setForm(p => ({ ...p, couponCode: e.target.value.toUpperCase() }))}
                        placeholder="e.g. SSC2026, FIRSTBUY"
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>2. Discount Value</label>
                      <input
                        type="number"
                        value={form.couponDiscount === undefined || form.couponDiscount === null || form.couponDiscount === 0 ? '' : form.couponDiscount}
                        onChange={(e) => setForm(p => ({ ...p, couponDiscount: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                        min="0"
                        placeholder="e.g. 50 or 10"
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>3. Discount Unit</label>
                      <select
                        value={form.couponType || 'flat'}
                        onChange={(e) => setForm(p => ({ ...p, couponType: e.target.value as any }))}
                      >
                        <option value="flat">₹ Flat Amount (Rupees)</option>
                        <option value="percentage">% Percentage Discount</option>
                      </select>
                    </div>
                  </div>
                  <p className="form-hint" style={{ margin: '8px 0 0' }}>
                    Buyers type this code in the cart; the server applies it only to this product. Leave the code empty for no coupon.
                  </p>
                </div>
                )}

              </div>
            )}

            {/* ── TAB 4: OVERVIEW, FEATURES & TECH SPECS ── */}
            {activeTab === 'details' && (
              <div className="form-tab-pane">

                <div className="form-group full-width">
                  <label>Product Overview Description *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                    rows={4}
                    required
                    placeholder="Provide comprehensive overview description for SSC/RRB/CPCT exam aspirants..."
                  />
                </div>

                {/* Dynamic Key Features */}
                <div className="pm-dynamic-section">
                  <label className="pm-section-label">Key Features (Bullet Points)</label>
                  {(form.features || ['']).map((feat, index) => (
                    <div key={index} className="pm-dynamic-row">
                      <input
                        type="text"
                        value={feat}
                        onChange={(e) => handleFeatureChange(index, e.target.value)}
                        placeholder={`Feature #${index + 1} (e.g. 87 Key TKL Compact Layout)`}
                      />
                      {index > 0 && (
                        <button
                          type="button"
                          className="pm-remove-row-btn"
                          onClick={() => removeFeatureField(index)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="pm-add-row-btn" onClick={addFeatureField}>
                    <FontAwesomeIcon icon={faPlus} /> Add Feature Bullet
                  </button>
                </div>

                {/* Dynamic Technical Specifications */}
                <div className="pm-dynamic-section" style={{ marginTop: '20px' }}>
                  <label className="pm-section-label">Technical Specifications (Key-Value Pairs)</label>
                  {specList.map((spec, index) => (
                    <div key={index} className="pm-dynamic-row">
                      <input
                        type="text"
                        value={spec.key}
                        onChange={(e) => handleSpecChange(index, 'key', e.target.value)}
                        placeholder="Spec Name (e.g. Switch Type)"
                        style={{ width: '40%' }}
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => handleSpecChange(index, 'value', e.target.value)}
                        placeholder="Value (e.g. Tactile Blue)"
                        style={{ width: '55%' }}
                      />
                      <button
                        type="button"
                        className="pm-remove-row-btn"
                        onClick={() => removeSpecField(index)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  ))}
                  <button type="button" className="pm-add-row-btn" onClick={addSpecField}>
                    <FontAwesomeIcon icon={faPlus} /> Add Specification Field
                  </button>
                </div>

              </div>
            )}

            {/* ── TAB 5: SEO & STATUS ── */}
            {activeTab === 'seo' && (
              <div className="form-tab-pane">

                <div className="form-grid-2col" style={{ marginBottom: '8px' }}>
                  <div>
                    <div className="form-group">
                      <label>Meta Title (SEO)</label>
                      <input
                        type="text"
                        value={form.metaTitle || ''}
                        onChange={(e) => setForm(p => ({ ...p, metaTitle: e.target.value }))}
                        placeholder="Redragon K552 Mechanical Keyboard | TypeGear Store"
                        maxLength={150}
                      />
                      <span style={{ fontSize: '11px', color: (form.metaTitle || '').length > 60 ? '#e11d48' : '#64748b', display: 'block', marginTop: '4px' }}>
                        {(form.metaTitle || '').length}/60 characters (Max 150 limit)
                      </span>
                    </div>

                    <div className="form-group">
                      <label>Product Priority (1 to 1000)</label>
                      <input
                        type="number"
                        value={form.priority === undefined || form.priority === null ? '' : form.priority}
                        onChange={(e) => setForm(p => ({ ...p, priority: e.target.value === '' ? '' as any : Number(e.target.value) }))}
                        min="1"
                        max="1000"
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ height: '100%' }}>
                    <label>Meta Description (SEO)</label>
                    <textarea
                      value={form.metaDescription || ''}
                      onChange={(e) => setForm(p => ({ ...p, metaDescription: e.target.value }))}
                      style={{ height: '76px', minHeight: '76px' }}
                      placeholder="Buy Redragon K552 Keyboard with tactile blue switches..."
                      maxLength={300}
                    />
                    <span style={{ fontSize: '11px', color: (form.metaDescription || '').length > 160 ? '#e11d48' : '#64748b', display: 'block', marginTop: '4px' }}>
                      {(form.metaDescription || '').length}/160 characters (Max 300 limit)
                    </span>
                  </div>
                </div>

                <div className="form-group" style={{ maxWidth: '360px' }}>
                  <label>Review status</label>
                  <select
                    value={form.status || 'approved'}
                    onChange={(e) => setForm(p => ({ ...p, status: e.target.value as any }))}
                  >
                    <option value="approved">Approved (can be shown)</option>
                    <option value="pending">Pending review (hidden)</option>
                    <option value="rejected">Rejected (hidden)</option>
                  </select>
                  <p className="form-hint">Use “Pending review” for a local seller product you have not checked yet.</p>
                </div>

                {/* Horizontal Active & Featured Promotions Section */}
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 12px', marginTop: '6px' }}>
                  <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#1e3a8a', margin: '0 0 6px 0', display: 'block', fontFamily: "'Roboto Serif', serif" }}>
                    Active &amp; Featured Promotions
                  </label>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                    <div
                      onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: form.isActive ? '#f0fdf4' : '#fef2f2',
                        color: form.isActive ? '#166534' : '#dc2626',
                        border: form.isActive ? '1px solid #bbf7d0' : '1px solid #fecaca',
                        userSelect: 'none',
                        fontFamily: "'Roboto Serif', serif"
                      }}
                      title="Click to toggle Active / Inactive status"
                    >
                      <span>{form.isActive ? '✅ Product Active & Visible' : '❌ Product Inactive (Hidden)'}</span>
                    </div>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', margin: 0, cursor: 'pointer', fontSize: '12px', fontWeight: 500, color: '#dc2626', fontFamily: "'Roboto Serif', serif" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isLightningDeal}
                        onChange={(e) => setForm(p => ({ ...p, isLightningDeal: e.target.checked }))}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Show in “Top picks”</span>
                    </label>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', margin: 0, cursor: 'pointer', fontSize: '12px', fontWeight: 500, color: '#ca8a04', fontFamily: "'Roboto Serif', serif" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isFeatured}
                        onChange={(e) => setForm(p => ({ ...p, isFeatured: e.target.checked }))}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Featured (listed first in the store)</span>
                    </label>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', margin: 0, cursor: 'pointer', fontSize: '12px', fontWeight: 500, color: '#2563eb', fontFamily: "'Roboto Serif', serif" }}>
                      <input
                        type="checkbox"
                        checked={!!form.isDealOfTheDay}
                        onChange={(e) => setForm(p => ({ ...p, isDealOfTheDay: e.target.checked }))}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Also in “Top picks” row</span>
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* Bottom Status & Center Save Product Submit Bar — Identical to AddPassage */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid #cbd5e1',
                background: '#f8fafc',
                padding: '12px 16px',
                borderRadius: '6px'
              }}
            >
              <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                Status: <strong style={{ color: form.isActive ? '#059669' : '#dc2626' }}>{form.isActive ? 'Active' : 'Inactive'}</strong>
              </span>

              <button
                type="button"
                onClick={() => handleSubmit()}
                style={{
                  height: '36px',
                  padding: '0 24px',
                  fontSize: '13px',
                  fontWeight: 500,
                  background: '#1e3a8a',
                  color: '#ffffff',
                  border: '1px solid #1e3a8a',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: "'Roboto Serif', serif"
                }}
              >
                <FontAwesomeIcon icon={faSave} /> {saving ? 'Saving…' : product ? 'Update Product' : 'Save Product'}
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="back-button"
                style={{
                  height: '32px',
                  padding: '0 14px',
                  fontSize: '12px'
                }}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      </div>

      {previewLightboxUrl && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setPreviewLightboxUrl(null)}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setPreviewLightboxUrl(null)}
              style={{
                position: 'absolute',
                top: '-14px',
                right: '-14px',
                background: '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: '50%',
                width: '28px',
                height: '28px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
            <img
              src={previewLightboxUrl}
              alt="Enlarged Preview"
              style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '8px', objectFit: 'contain', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
            />
          </div>
        </div>
      )}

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
