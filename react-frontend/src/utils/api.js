// API Configuration Utility
// Automatically detects backend URL based on environment variables and hostname

const getBackendUrl = () => {
  // Use environment variable if available
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }

  const hostname = window.location.hostname;
  
  // Development environment
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:9501';
  }
  
  // Production environment
  if (hostname === 'typinghub.in' || hostname === 'www.typinghub.in') {
    // In production, the backend runs on the same domain (port 80)
    return 'https://typinghub.in';
  }
  
  // For any other domain (staging, testing, etc.)
  return `https://${hostname}`;
};

// Debug logging (only in development)
if (process.env.NODE_ENV === 'development') {
  // console.log('API_BASE_URL:', getBackendUrl());
  // console.log('Current hostname:', window.location.hostname);
  // console.log('Environment:', process.env.NODE_ENV);
}

const API_BASE_URL = getBackendUrl();

const getCookie = (name) => {
  const cookie = document.cookie || '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
};

const maybeAddCsrfHeader = (headers = {}) => {
  // Double-submit CSRF: send header when csrfToken cookie exists.
  const csrf = getCookie('csrfToken');
  if (!csrf) return headers;
  return { ...headers, 'X-CSRF-Token': csrf };
};

// API helper functions
export const api = {
  // GET request
  get: async (endpoint, options = {}) => {
    const { headers: customHeaders, ...otherOptions } = options;
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...customHeaders,
      },
      ...otherOptions,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  // POST request
  post: async (endpoint, data = {}, options = {}) => {
    const { headers: customHeaders, ...otherOptions } = options;
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...maybeAddCsrfHeader(customHeaders),
      },
      body: JSON.stringify(data),
      ...otherOptions,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  // PUT request
  put: async (endpoint, data = {}, options = {}) => {
    const { headers: customHeaders, ...otherOptions } = options;
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...maybeAddCsrfHeader(customHeaders),
      },
      body: JSON.stringify(data),
      ...otherOptions,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  // DELETE request
  delete: async (endpoint, options = {}) => {
    const { headers: customHeaders, ...otherOptions } = options;
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...maybeAddCsrfHeader(customHeaders),
      },
      ...otherOptions,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  // File upload
  upload: async (endpoint, formData, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        ...maybeAddCsrfHeader(options.headers),
      },
      body: formData,
      ...options,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },
};

// Export the base URL for direct use if needed
export { API_BASE_URL };

// Export individual methods for convenience
export const { get, post, put, delete: del, upload } = api;

// Order API helper functions
export const orderAPI = {
  getStoreConfig: async () => {
    const response = await fetch(`${API_BASE_URL}/api/orders/config`);
    if (!response.ok) throw new Error('Failed to fetch store config');
    return response.json();
  },

  updateStoreConfig: async (configData, token) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/config`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(configData)
    });
    if (!response.ok) throw new Error('Failed to update store config');
    return response.json();
  },

  createOrder: async (orderData, token) => {
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify(orderData)
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || 'Failed to place order');
    }
    return response.json();
  },

  getMyOrders: async (token) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch my orders');
    return response.json();
  },

  getOrderById: async (orderId) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);
    if (!response.ok) throw new Error('Order not found');
    return response.json();
  },

  // The admin endpoint is paginated (default 50, max 200 per page). Walk the
  // pages so the dashboard still shows every order.
  getAllOrdersAdmin: async (token, { limit = 200, maxPages = 25 } = {}) => {
    const fetchPage = async (page) => {
      const response = await fetch(
        `${API_BASE_URL}/api/orders/admin/all?page=${page}&limit=${limit}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error('Failed to fetch admin orders');
      return response.json();
    };

    const first = await fetchPage(1);
    if (!first.success) return first;

    const orders = [...(first.orders || [])];
    const totalPages = Math.min(Number(first.pages) || 1, maxPages);
    for (let page = 2; page <= totalPages; page++) {
      const next = await fetchPage(page);
      if (!next.success) break;
      orders.push(...(next.orders || []));
    }

    return { ...first, orders, count: orders.length };
  },

  updateOrderStatusAdmin: async (orderId, updateData, token) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/admin/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    });
    if (!response.ok) throw new Error('Failed to update order status');
    return response.json();
  },

  createRazorpayOrder: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/create-razorpay-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create Razorpay payment order');
    return response.json();
  },

  verifyRazorpayPayment: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/verify-razorpay-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to verify Razorpay payment');
    return response.json();
  },

  deleteOrderAdmin: async (orderId, token) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/admin/${orderId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to delete order');
    return response.json();
  }
};

export default api; 