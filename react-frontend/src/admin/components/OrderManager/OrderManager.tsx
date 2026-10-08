import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBox, faTruck,
  faSearch, faPrint, faLock, faLockOpen,
  faMapMarkerAlt, faSync, faEye, faTrash
} from '@fortawesome/free-solid-svg-icons';
import { orderAPI } from '../../../services/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import './OrderManager.css';

interface OrderItem {
  product: any;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderId: string;
  createdAt: string;
  items: OrderItem[];
  shippingAddress: {
    fullName: string;
    mobile: string;
    alternateMobile?: string;
    pincode: string;
    addressLine: string;
    landmark?: string;
    city: string;
    state: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  courierPartner: string;
  trackingNumber: string;
  trackingUrl: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode?: string;
}

export const OrderManager: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewOrderDetails, setViewOrderDetails] = useState<Order | null>(null);

  // Store Configuration (COD Control Toggle)
  const [storeConfig, setStoreConfig] = useState({
    enableCOD: true,
    freeShippingThreshold: 499,
    flatShippingFee: 50
  });
  const [configSaving, setConfigSaving] = useState(false);

  // Edit Courier Form State for Selected Order
  const [courierForm, setCourierForm] = useState({
    orderStatus: 'Pending',
    paymentStatus: 'Pending',
    courierPartner: 'Delhivery',
    trackingNumber: '',
    trackingUrl: ''
  });
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  const getToken = () => getAccessToken() || '';

  // Fetch Store Config & Orders
  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const [configResp, ordersResp] = await Promise.all([
        orderAPI.getStoreConfig(),
        orderAPI.getAllOrdersAdmin(token).catch(() => ({ success: false, orders: [] }))
      ]);

      if (configResp.success && configResp.config) {
        setStoreConfig({
          enableCOD: Boolean(configResp.config.enableCOD),
          freeShippingThreshold: Number(configResp.config.freeShippingThreshold) || 499,
          flatShippingFee: Number(configResp.config.flatShippingFee) || 50
        });
      }

      if (ordersResp.success && ordersResp.orders) {
        setOrders(ordersResp.orders);
      }
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      if (!isSilent) setError(err.message || 'Failed to load order data.');
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(false);
    const timer = setInterval(() => {
      fetchData(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [fetchData]);

  // Handle COD Control Toggle
  const handleToggleCOD = async () => {
    setConfigSaving(true);
    try {
      const token = getAccessToken() || localStorage.getItem('accessToken') || '';
      const updatedCOD = !storeConfig.enableCOD;
      const resp = await orderAPI.updateStoreConfig({ enableCOD: updatedCOD }, token);
      if (resp.success) {
        setStoreConfig(prev => ({ ...prev, enableCOD: updatedCOD }));
        setUpdateMsg(`✅ Cash on Delivery (COD) is now ${updatedCOD ? 'ENABLED' : 'DISABLED'}!`);
        setTimeout(() => setUpdateMsg(null), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update COD setting');
    } finally {
      setConfigSaving(false);
    }
  };

  // Open Edit Order Modal
  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setCourierForm({
      orderStatus: order.orderStatus || 'Pending',
      paymentStatus: order.paymentStatus || 'Pending',
      courierPartner: order.courierPartner || 'Delhivery',
      trackingNumber: order.trackingNumber || '',
      trackingUrl: order.trackingUrl || ''
    });
  };

  // Submit Order Tracking Update
  const handleUpdateOrderTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      const token = getAccessToken() || localStorage.getItem('accessToken') || '';
      const resp = await orderAPI.updateOrderStatusAdmin(selectedOrder.orderId, courierForm, token);
      if (resp.success && resp.order) {
        setOrders(prev => prev.map(o => o.orderId === selectedOrder.orderId ? resp.order : o));
        setSelectedOrder(resp.order);
        setUpdateMsg(`🎉 Order ${selectedOrder.orderId} updated to "${resp.order.orderStatus}"!`);
        setTimeout(() => setUpdateMsg(null), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  // Delete Order permanently
  const handleDeleteOrder = async (orderId: string) => {
    const order = orders.find(o => o.orderId === orderId);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'order',
        itemId: order?._id || orderId,
        itemName: `Order ${orderId}`,
        confirmMessage: `Are you sure you want to permanently delete Order ${orderId}? This action cannot be undone.`,
        executeDelete: async () => {
          const token = getAccessToken();
          let resp: any;
          if (orderAPI && typeof orderAPI.deleteOrderAdmin === 'function') {
            resp = await orderAPI.deleteOrderAdmin(orderId, token || '');
          } else {
            const headers: Record<string, string> = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;
            const response = await fetch(`/api/orders/admin/${orderId}`, {
              method: 'DELETE',
              headers
            });
            resp = await response.json();
          }
          if (!resp.success) {
            throw new Error(resp.message || 'Failed to delete order.');
          }
          setOrders(prev => prev.filter(o => o.orderId !== orderId));
        }
      });
      if (result === 'requested') alert('Deletion request sent to Super Admin');
    } catch (err: any) {
      alert(err.message || 'Error deleting order.');
    }
  };

  // Print Premium Official Shipping Label / Invoice
  /**
   * Escapes a value for interpolation into the printable label markup.
   *
   * Every field below (customer name, address, landmark, product title …) is
   * supplied by an unauthenticated guest at checkout and was previously written
   * straight into document.write() with no encoding. A shipping address
   * containing a <script> tag executed in the admin's browser the moment a
   * label was printed — and that document is same-origin with the admin panel,
   * so it could read the admin token out of localStorage. Store XSS to full
   * admin takeover, triggered by a routine daily action.
   */
  const esc = (value: unknown): string =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const handlePrintSlip = (order: Order) => {
    const printWin = window.open('', '_blank', 'width=850,height=750');
    if (!printWin) return alert('Please allow popups to print shipping label.');

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shipping Slip - ${esc(order.orderId)} - TypingHub.in</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
              color: #0f172a; 
              background: #ffffff; 
              padding: 24px;
            }
            .slip-card { 
              border: 2px dashed #0f172a; 
              border-radius: 12px; 
              padding: 24px 28px; 
              max-width: 680px; 
              margin: 0 auto;
              background: #ffffff;
            }
            
            /* Header */
            .header { 
              display: flex; 
              justify-content: space-between; 
              align-items: flex-start;
              border-bottom: 2px solid #0f172a; 
              padding-bottom: 14px; 
            }
            .brand-logo-title {
              font-size: 22px;
              font-weight: 800;
              color: #1e3a8a;
              letter-spacing: -0.5px;
            }
            .brand-sub {
              font-size: 12px;
              font-weight: 600;
              color: #475569;
              margin-top: 2px;
            }
            .order-meta-box {
              text-align: right;
              font-size: 12.5px;
              line-height: 1.5;
            }
            .order-meta-box strong {
              color: #0f172a;
            }
            .order-id-highlight {
              font-family: monospace;
              font-size: 14.5px;
              font-weight: 800;
              color: #2563eb;
            }

            /* Address Box */
            .addr-container {
              margin-top: 18px;
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-radius: 10px;
              padding: 16px;
            }
            .addr-label {
              font-size: 11px;
              font-weight: 800;
              color: #1e40af;
              text-transform: uppercase;
              letter-spacing: 0.8px;
              margin-bottom: 6px;
            }
            .customer-name {
              font-size: 16px;
              font-weight: 800;
              color: #0f172a;
              margin-bottom: 4px;
            }
            .full-address {
              font-size: 13px;
              line-height: 1.5;
              color: #334155;
            }
            .contact-row {
              margin-top: 10px;
              padding-top: 8px;
              border-top: 1px dashed #cbd5e1;
              font-size: 12.5px;
              font-weight: 700;
              color: #0f172a;
            }

            /* Table */
            .item-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-top: 18px; 
              border-radius: 8px;
              overflow: hidden;
              border: 1px solid #e2e8f0;
            }
            .item-table th { 
              background: #f1f5f9; 
              color: #334155; 
              padding: 10px 12px; 
              font-size: 11.5px; 
              font-weight: 750; 
              text-transform: uppercase; 
              letter-spacing: 0.3px;
              text-align: left;
            }
            .item-table td { 
              border-top: 1px solid #e2e8f0; 
              padding: 10px 12px; 
              font-size: 13px; 
              color: #1e293b;
            }

            /* Footer Recap */
            .footer-recap {
              margin-top: 18px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-top: 14px;
              border-top: 2px solid #0f172a;
            }
            .pay-method-pill {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 6px;
              font-size: 12px;
              font-weight: 750;
              background: #eff6ff;
              color: #1d4ed8;
              border: 1px solid #bfdbfe;
            }
            .total-amount-box {
              text-align: right;
            }
            .total-amount-box span {
              font-size: 12px;
              color: #64748b;
            }
            .total-amount-box strong {
              font-size: 18px;
              color: #0f172a;
              display: block;
            }
            
            .watermark {
              text-align: center;
              margin-top: 18px;
              font-size: 11px;
              color: #94a3b8;
              font-weight: 600;
            }
          </style>
        </head>
        <body>
          <div class="slip-card">
            
            <!-- Header -->
            <div class="header">
              <div>
                <div class="brand-logo-title">TypingHub.in</div>
                <div class="brand-sub">TypeGear Official Store Delivery Slip</div>
              </div>
              <div class="order-meta-box">
                <div>Order ID: <span class="order-id-highlight">${esc(order.orderId)}</span></div>
                <div>Date: <strong>${new Date(order.createdAt).toLocaleDateString('en-IN')}</strong></div>
              </div>
            </div>

            <!-- Complete Address Box -->
            <div class="addr-container">
              <div class="addr-label">DELIVER TO:</div>
              <div class="customer-name">${esc(order.shippingAddress.fullName)}</div>
              <div class="full-address">
                ${esc(order.shippingAddress.addressLine)}<br/>
                ${order.shippingAddress.landmark ? 'Landmark: ' + esc(order.shippingAddress.landmark) + '<br/>' : ''}
                ${esc(order.shippingAddress.city)}, ${esc(order.shippingAddress.state)} — <strong>${esc(order.shippingAddress.pincode)}</strong>
              </div>
              <div class="contact-row">
                Contact Mobile: <strong>+91 ${esc(order.shippingAddress.mobile)}</strong>
                ${order.shippingAddress.alternateMobile ? ` | Alt: ${esc(order.shippingAddress.alternateMobile)}` : ''}
              </div>
            </div>

            <!-- Items Table -->
            <table class="item-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(it => `
                  <tr>
                    <td><strong>${esc(it.product?.title || 'TypeGear Product')}</strong></td>
                    <td style="text-align: center; font-weight: 700;">${esc(it.quantity)}</td>
                    <td style="text-align: right; font-weight: 700;">₹${(it.price * it.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <!-- Footer Summary -->
            <div class="footer-recap">
              <div class="pay-method-pill">
                Payment: ${esc(order.paymentMethod)} (${esc(order.paymentStatus)})
              </div>
              <div class="total-amount-box">
                <span>Total Amount Paid:</span>
                <strong>₹${order.totalAmount.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div class="watermark">
              Official Invoice &amp; Shipping Label generated by TypingHub.in Store Management System
            </div>
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // Filtered Orders
  const filteredOrders = orders.filter(o => {
    const matchesFilter = activeFilter === 'All' || o.orderStatus.toLowerCase() === activeFilter.toLowerCase();
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch = !query || 
      o.orderId.toLowerCase().includes(query) ||
      o.shippingAddress.fullName.toLowerCase().includes(query) ||
      o.shippingAddress.mobile.includes(query) ||
      o.shippingAddress.pincode.includes(query);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="order-manager-page">
      
      {/* EVERYTHING IN ONE SINGLE UNIFIED CARD SECTION */}
      <div className="om-single-card-section">
        
        {/* Row 1: Title, Subtitle, COD Toggle & Refresh Button */}
        <div className="om-unified-top-row">
          <div className="om-header-left">
            <FontAwesomeIcon icon={faBox} className="om-icon" />
            <div>
              <h2>Orders &amp; Shipping Manager</h2>
              <p>Manage customer orders, track shipping logistics &amp; control Cash on Delivery settings.</p>
            </div>
          </div>

          <div className="om-header-right-actions">
            <button 
              className={`cod-toggle-btn ${storeConfig.enableCOD ? 'active-cod' : 'disabled-cod'}`}
              onClick={handleToggleCOD}
              disabled={configSaving}
              title={storeConfig.enableCOD ? 'Click to disable COD' : 'Click to enable COD'}
            >
              <FontAwesomeIcon icon={storeConfig.enableCOD ? faLockOpen : faLock} style={{ marginRight: 6 }} />
              {storeConfig.enableCOD ? 'Disable COD (Prevent Fraud)' : 'Enable Cash on Delivery'}
            </button>

            <button className="om-refresh-btn" onClick={() => fetchData(false)} title="Refresh Orders">
              <FontAwesomeIcon icon={faSync} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {updateMsg && <div className="om-toast-msg">{updateMsg}</div>}
        {error && <div className="om-toast-msg" style={{ background: '#ef4444' }}>⚠️ {error}</div>}

        {/* Divider 1 */}
        <div className="om-unified-divider" />

        {/* Row 2: Filter Tabs & Search Box */}
        <div className="om-unified-bottom-row">
          <div className="om-filter-pills">
            {['All', 'Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map(f => (
              <button
                key={f}
                className={`filter-pill ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="om-search-box">
            <FontAwesomeIcon icon={faSearch} className="search-ic" />
            <input
              type="text"
              placeholder="Search Order ID, Name, Mobile, Pincode..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Divider 2 */}
        <div className="om-unified-divider" />

        {/* Row 3: Orders Table inside the same Single Section */}
        {loading ? (
          <div className="om-loading">Loading store orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="om-empty-box">
            <FontAwesomeIcon icon={faBox} className="empty-ic" />
            <h3>No Orders Found</h3>
            <p>Orders placed by customers on TypeGear Store will appear here.</p>
          </div>
        ) : (
          <div className="om-table-wrap">
            <table className="om-table">
              <thead>
                <tr>
                  <th>Order ID &amp; Date</th>
                  <th>Customer &amp; Address</th>
                  <th>Items &amp; Amount</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                  <th>Courier Tracking</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.orderId}>
                    <td>
                      <strong className="order-id-tag">{o.orderId}</strong>
                      <div className="order-date">{new Date(o.createdAt).toLocaleString('en-IN')}</div>
                    </td>
                    <td style={{ maxWidth: 220 }}>
                      <div 
                        style={{ 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          fontSize: 12.5,
                          color: '#0f172a'
                        }}
                        title={`${o.shippingAddress.fullName} • ${o.shippingAddress.mobile} • ${o.shippingAddress.city}, ${o.shippingAddress.pincode}`}
                      >
                        <strong>{o.shippingAddress.fullName}</strong>
                        <span style={{ color: '#64748b', margin: '0 5px' }}>•</span>
                        <span style={{ color: '#334155' }}>{o.shippingAddress.mobile}</span>
                        <span style={{ color: '#64748b', margin: '0 5px' }}>•</span>
                        <span style={{ color: '#475569' }}>{o.shippingAddress.city}, {o.shippingAddress.pincode}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                        <span className="order-items-count" style={{ fontSize: 12, color: '#64748b' }}>{o.items.length} Item{o.items.length !== 1 ? 's' : ''}</span>
                        <span style={{ color: '#94a3b8' }}>•</span>
                        <strong className="order-price" style={{ fontSize: 13.5, color: '#0f172a' }}>₹{o.totalAmount.toLocaleString('en-IN')}</strong>
                      </div>
                    </td>
                    <td>
                      <span className={`pay-badge pay-${o.paymentStatus.toLowerCase()}`}>
                        {o.paymentMethod} ({o.paymentStatus})
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge status-${o.orderStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td>
                      {o.courierPartner ? (
                        <div>
                          <strong>{o.courierPartner}</strong>
                          {o.trackingNumber && <div className="tracking-num">AWB: {o.trackingNumber}</div>}
                        </div>
                      ) : (
                        <span className="no-courier">Not Assigned</span>
                      )}
                    </td>
                    <td>
                      <div className="action-btns-row">
                        <button 
                          className="om-edit-btn" 
                          style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}
                          onClick={() => setViewOrderDetails(o)} 
                          title="View Full Customer & Order Details"
                        >
                          <FontAwesomeIcon icon={faEye} />
                          <span>View</span>
                        </button>
                        <button className="om-edit-btn" onClick={() => handleEditOrder(o)}>
                          Manage
                        </button>
                        <button className="om-print-btn" onClick={() => handlePrintSlip(o)} title="Print Official Shipping Label">
                          <FontAwesomeIcon icon={faPrint} />
                        </button>
                        <button 
                          className="om-print-btn" 
                          style={{ color: '#dc2626', borderColor: '#fca5a5', background: '#fef2f2' }}
                          onClick={() => handleDeleteOrder(o.orderId)} 
                          title="Delete Order Permanently"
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

      {/* EDIT LOGISTICS & TRACKING MODAL */}
      {selectedOrder && (
        <div className="om-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="om-modal-container" onClick={e => e.stopPropagation()}>
            <div className="om-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FontAwesomeIcon icon={faTruck} style={{ color: '#2563eb', fontSize: '15px' }} />
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 750, color: '#0f172a' }}>
                  Manage Order Logistics: <span style={{ color: '#2563eb', fontFamily: 'monospace' }}>{selectedOrder.orderId}</span>
                </h3>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '18px', color: '#64748b', cursor: 'pointer', padding: '2px 6px' }}
                title="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateOrderTracking} className="om-modal-body">
              <div className="om-modal-grid">
                <div className="form-group">
                  <label style={{ fontSize: '12px', fontWeight: 650, color: '#334155', marginBottom: '4px' }}>Order Status</label>
                  <select
                    value={courierForm.orderStatus}
                    onChange={e => setCourierForm({ ...courierForm, orderStatus: e.target.value })}
                    style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '13px', outline: 'none' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '12px', fontWeight: 650, color: '#334155', marginBottom: '4px' }}>Payment Status</label>
                  <select
                    value={courierForm.paymentStatus}
                    onChange={e => setCourierForm({ ...courierForm, paymentStatus: e.target.value })}
                    style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '13px', outline: 'none' }}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '12px', fontWeight: 650, color: '#334155', marginBottom: '4px' }}>Courier Partner Name</label>
                <select
                  value={courierForm.courierPartner}
                  onChange={e => setCourierForm({ ...courierForm, courierPartner: e.target.value })}
                  style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '13px', outline: 'none' }}
                >
                  <option value="Delhivery">Delhivery</option>
                  <option value="Shiprocket">Shiprocket</option>
                  <option value="Speed Post (India Post)">Speed Post (India Post)</option>
                  <option value="DTDC">DTDC Courier</option>
                  <option value="BlueDart">BlueDart</option>
                  <option value="Self / Local Courier">Self / Local Courier</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ fontSize: '12px', fontWeight: 650, color: '#334155', marginBottom: '4px' }}>AWB Tracking Number</label>
                <input
                  type="text"
                  placeholder="e.g. DELHIVERY-98240192"
                  value={courierForm.trackingNumber}
                  onChange={e => setCourierForm({ ...courierForm, trackingNumber: e.target.value })}
                  style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontSize: '12px', fontWeight: 650, color: '#334155', marginBottom: '4px' }}>Live Tracking URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://delhivery.com/track/package/..."
                  value={courierForm.trackingUrl}
                  onChange={e => setCourierForm({ ...courierForm, trackingUrl: e.target.value })}
                  style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px', outline: 'none' }}
                />
              </div>

              <div className="om-modal-foot">
                <button type="button" className="om-btn-cancel" onClick={() => setSelectedOrder(null)}>
                  Cancel
                </button>
                <button type="submit" className="om-btn-save">
                  Save Logistics &amp; Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL CUSTOMER & ORDER DETAILS VIEW MODAL */}
      {viewOrderDetails && (
        <div className="om-modal-overlay" onClick={() => setViewOrderDetails(null)}>
          <div className="om-modal-container" onClick={e => e.stopPropagation()} style={{ width: 660, maxWidth: '94vw', borderRadius: 14, padding: 22 }}>
            
            {/* Header */}
            <div className="om-modal-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', padding: '4px 0 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FontAwesomeIcon icon={faBox} style={{ color: '#2563eb', fontSize: '16px' }} />
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 750, color: '#0f172a' }}>
                  Full Order Details: <span style={{ color: '#2563eb', fontFamily: 'monospace' }}>{viewOrderDetails.orderId}</span>
                </h3>
              </div>
              <button 
                onClick={() => setViewOrderDetails(null)}
                style={{ 
                  background: '#f1f5f9', 
                  border: '1px solid #cbd5e1', 
                  borderRadius: 6, 
                  padding: '4px 12px', 
                  fontSize: '12px', 
                  fontWeight: 700, 
                  cursor: 'pointer', 
                  color: '#334155' 
                }}
              >
                Close
              </button>
            </div>

            <div className="om-modal-body" style={{ padding: '16px 0 0 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
              
              {/* Customer Delivery Info Box */}
              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#1e40af', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '2px 8px', borderRadius: 4, width: 'fit-content', display: 'inline-flex', alignItems: 'center', gap: 5, letterSpacing: '0.4px' }}>
                  <FontAwesomeIcon icon={faMapMarkerAlt} />
                  <span>FULL DELIVERY ADDRESS &amp; CONTACT</span>
                </div>

                <div style={{ fontSize: '14.5px', color: '#0f172a', fontWeight: 750, marginTop: 2 }}>{viewOrderDetails.shippingAddress.fullName}</div>
                
                <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                  <strong>Street Address:</strong> {viewOrderDetails.shippingAddress.addressLine}<br />
                  {viewOrderDetails.shippingAddress.landmark && (
                    <><strong>Landmark:</strong> {viewOrderDetails.shippingAddress.landmark}<br /></>
                  )}
                  <strong>City &amp; State:</strong> {viewOrderDetails.shippingAddress.city}, {viewOrderDetails.shippingAddress.state} — <strong>{viewOrderDetails.shippingAddress.pincode}</strong>
                </div>

                <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: 8, marginTop: 2, fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', color: '#0f172a', flexWrap: 'wrap', gap: 8 }}>
                  <span>📞 <strong>Mobile:</strong> +91 {viewOrderDetails.shippingAddress.mobile}</span>
                  {viewOrderDetails.shippingAddress.alternateMobile && (
                    <span><strong>Alt Mobile:</strong> +91 {viewOrderDetails.shippingAddress.alternateMobile}</span>
                  )}
                </div>
              </div>

              {/* Order Products List Box */}
              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 10, padding: 14 }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', fontWeight: 750, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: 6 }}>
                  Order Products ({viewOrderDetails.items.length}):
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {viewOrderDetails.items.map((it, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, borderBottom: idx !== viewOrderDetails.items.length - 1 ? '1px dashed #e2e8f0' : 'none', paddingBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, flex: 1 }}>
                        <span style={{ color: '#2563eb', fontWeight: 800 }}>•</span>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 650, color: '#0f172a', lineHeight: 1.35 }}>
                            {it.product?.title || 'TypeGear Item'}
                          </div>
                          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>
                            Quantity: {it.quantity}
                            {it.product?.productType === 'vendor' && it.product?.sellerName ? ` · Local seller: ${it.product.sellerName} (contact in Product Manager)` : ''}
                          </span>
                        </div>
                      </div>
                      <strong style={{ fontSize: '13.5px', color: '#0f172a', whiteSpace: 'nowrap' }}>
                        ₹{(it.price * it.quantity).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Courier & Logistics Status Footer */}
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px', fontSize: '12.5px', color: '#15803d', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong>Courier:</strong> {viewOrderDetails.courierPartner || 'Not Assigned'} {viewOrderDetails.trackingNumber ? `(AWB: ${viewOrderDetails.trackingNumber})` : ''}
                </div>
                <button 
                  onClick={() => { setViewOrderDetails(null); handlePrintSlip(viewOrderDetails); }}
                  style={{ background: '#16a34a', color: '#ffffff', border: 'none', borderRadius: 6, padding: '6px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Print Shipping Label
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderManager;
