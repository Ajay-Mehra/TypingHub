import { api, API_BASE_URL } from '../utils/api';
import { API_CONFIG } from '../config/api';
import { clearAccessToken, getAccessToken, setAccessToken, getCsrfToken } from '../utils/authToken';
import { queryCache } from '../utils/queryCache';

// Helper function to add auth token to requests
const addAuthToken = (options: any = {}) => {
    const token = getAccessToken();
    if (token) {
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    };
  }
  return options;
};

// Helper function to handle token refresh.
// The refresh endpoint is CSRF-protected (double-submit), so the csrfToken
// cookie must be echoed in the X-CSRF-Token header — without it every refresh
// was rejected with 403 and the user was bounced to /login.
const handleTokenRefresh = async () => {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const csrfToken = getCsrfToken();
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

    const response = await fetch(`${API_BASE_URL}/api${API_CONFIG.ENDPOINTS.AUTH.REFRESH_TOKEN}`, {
      method: 'POST',
      credentials: 'include',
      headers
    });

    if (response.ok) {
      const { accessToken } = await response.json();
      setAccessToken(accessToken);
      return accessToken;
    }

    // A non-OK response is a dead session, not a transient error. This branch
    // previously fell through and returned undefined silently.
    clearAccessToken();
    localStorage.removeItem('user');
    throw new Error('Session expired');
  } catch (error) {
    clearAccessToken();
    localStorage.removeItem('user');
    throw error;
  }
};

export const authService = {
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, credentials);
    return response;
  },

  register: async (userData: any) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
    return response;
  },

  googleLogin: async (data: { token: string; kickSessionId?: string }) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  checkIdentifierExists: async (identifier: string) => {
    const isEmail = identifier.includes('@');
    const body = isEmail ? { email: identifier } : { mobile: identifier };
    const response = await fetch(`${API_BASE_URL}/api/auth/exists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return response.json();
  },

  // Terminates one of the CALLER'S OWN sessions. Requires authentication and
  // the CSRF header; the endpoint verifies the session belongs to the caller.
  kickSession: async (kickSessionId: string) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const csrfToken = getCsrfToken();
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

    const response = await fetch(`${API_BASE_URL}/api/auth/kick-session`, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({ kickSessionId })
    });
    return response.json();
  },

  logout: async () => {
    await api.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT);
    clearAccessToken();
    localStorage.removeItem('user');
  }
};

export const passageService = {
  getAll: async () => {
    const options = addAuthToken();
    const response = await api.get(API_CONFIG.ENDPOINTS.PASSAGES.BASE, options);
    return response;
  },

  getByTest: async (testType: string) => {
    const options = addAuthToken();
    const response = await api.get(API_CONFIG.ENDPOINTS.PASSAGES.BY_TEST(testType), options);
    return response;
  },

  getById: async (id: string) => {
    const options = addAuthToken();
    const response = await api.get(API_CONFIG.ENDPOINTS.PASSAGES.BY_ID(id), options);
    return response;
  }
};

export const adminService = {
  getRequests: async () => {
    const options = addAuthToken();
    const response = await api.get(API_CONFIG.ENDPOINTS.ADMIN.REQUESTS, options);
    return response;
  },

  approveRequest: async (id: string) => {
    const options = addAuthToken();
    const response = await api.put(API_CONFIG.ENDPOINTS.ADMIN.APPROVE(id), {}, options);
    return response;
  },

  rejectRequest: async (id: string) => {
    const options = addAuthToken();
    const response = await api.put(API_CONFIG.ENDPOINTS.ADMIN.REJECT(id), {}, options);
    return response;
  }
};

export const deleteRequestService = {
  getAll: async () => {
    const options = addAuthToken();
    const response = await api.get(API_CONFIG.ENDPOINTS.DELETE_REQUESTS.BASE, options);
    return response;
  },

  create: async (request: any) => {
    const options = addAuthToken();
    const response = await api.post(API_CONFIG.ENDPOINTS.DELETE_REQUESTS.BASE, request, options);
    return response;
  },

  approve: async (id: string) => {
    const options = addAuthToken();
    const response = await api.put(API_CONFIG.ENDPOINTS.DELETE_REQUESTS.BY_ID(id), { status: 'approved' }, options);
    return response;
  },

  reject: async (id: string) => {
    const options = addAuthToken();
    const response = await api.put(API_CONFIG.ENDPOINTS.DELETE_REQUESTS.BY_ID(id), { status: 'rejected' }, options);
    return response;
  }
};

// Product API functions
export const productAPI = {
	// Get all products with search, filter, and sort
	getAllProducts: async (params?: {
		search?: string;
		category?: string;
		vendor?: string;
		sortBy?: string;
		sortOrder?: string;
		minPrice?: number;
		maxPrice?: number;
		page?: number;
		limit?: number;
	}) => {
		const queryParams = new URLSearchParams();
		if (params) {
			Object.entries(params).forEach(([key, value]) => {
				if (value !== undefined && value !== null) {
					queryParams.append(key, value.toString());
				}
			});
		}

		// Store and admin list the full catalogue. The API defaults to 20 per
		// page, so a call without page/limit used to hide everything after SKU 20.
		const wantsSinglePage = params?.page !== undefined || params?.limit !== undefined;
		if (!wantsSinglePage) {
			queryParams.set('limit', '100');
		}

		const fetchPage = async (qs: URLSearchParams) => {
			const response = await fetch(`${API_BASE_URL}/api/products?${qs.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch products');
			return response.json();
		};

		const first = await fetchPage(queryParams);
		if (wantsSinglePage || !first.pagination?.hasNext) {
			return first;
		}

		const products = [...(first.products || [])];
		const totalPages = Number(first.pagination.totalPages) || 1;
		for (let page = 2; page <= totalPages; page++) {
			queryParams.set('page', String(page));
			const chunk = await fetchPage(queryParams);
			products.push(...(chunk.products || []));
		}

		return {
			...first,
			products,
			pagination: {
				...first.pagination,
				currentPage: 1,
				totalPages: 1,
				hasNext: false,
				hasPrev: false,
				totalProducts: first.pagination.totalProducts ?? products.length
			}
		};
	},

	// Get product by slug
	getProductBySlug: async (slug: string) => {
		const cacheKey = `product:slug:${slug}`;
		const cached = queryCache.get(cacheKey, 120000);
		if (cached) return cached;

		const response = await fetch(`${API_BASE_URL}/api/products/slug/${slug}`);
		if (!response.ok) {
			throw Object.assign(new Error(response.status === 404 ? 'Product not found' : 'Unable to load product'), {
				status: response.status
			});
		}
		const data = await response.json();
		queryCache.set(cacheKey, data, 600000);
		return data;
	},

	// Get products by category
	getProductsByCategory: async (category: string, page = 1, limit = 20) => {
		const cacheKey = `products:category:${category}:${page}:${limit}`;
		const cached = queryCache.get(cacheKey, 120000);
		if (cached) return cached;

		const response = await fetch(`${API_BASE_URL}/api/products/category/${category}?page=${page}&limit=${limit}`);
		if (!response.ok) throw new Error('Failed to fetch products');
		const data = await response.json();
		queryCache.set(cacheKey, data, 600000);
		return data;
	},

	// Get categories with product counts
	getCategories: async () => {
		const cacheKey = 'products:categories';
		const cached = queryCache.get(cacheKey, 120000);
		if (cached) return cached;

		const response = await fetch(`${API_BASE_URL}/api/products/categories`);
		if (!response.ok) throw new Error('Failed to fetch categories');
		const data = await response.json();
		queryCache.set(cacheKey, data, 600000);
		return data;
	},

	// Admin functions (require authentication)
	createProduct: async (productData: any, token: string) => {
		queryCache.clear();
		const response = await fetch(`${API_BASE_URL}/api/products`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify(productData)
		});
		if (!response.ok) throw new Error('Failed to create product');
		return response.json();
	},

	updateProduct: async (id: string, productData: any, token: string) => {
		queryCache.clear();
		const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify(productData)
		});
		if (!response.ok) throw new Error('Failed to update product');
		return response.json();
	},

	deleteProduct: async (id: string, token: string) => {
		queryCache.clear();
		const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
			method: 'DELETE',
			headers: {
				'Authorization': `Bearer ${token}`
			}
		});
		if (!response.ok) throw new Error('Failed to delete product');
		return response.json();
	},

	bulkCreateProducts: async (products: any[], token: string) => {
		queryCache.clear();
		const response = await fetch(`${API_BASE_URL}/api/products/bulk`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify({ products })
		});
		if (!response.ok) throw new Error('Failed to create products');
		return response.json();
	},

	updateProductStatus: async (id: string, status: 'pending' | 'approved' | 'rejected', token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/products/${id}/status`, {
			method: 'PATCH',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify({ status })
		});
		if (!response.ok) throw new Error('Failed to update product status');
		return response.json();
	}
};

// Cart API functions
export const cartAPI = {
	getCart: async (token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/cart`, {
			headers: { 'Authorization': `Bearer ${token}` }
		});
		if (!response.ok) throw new Error('Failed to fetch user cart');
		return response.json();
	},

	syncCart: async (items: { productId?: string; product?: any; quantity: number }[], token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/cart/sync`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify({ items })
		});
		if (!response.ok) throw new Error('Failed to sync cart');
		return response.json();
	},

	addToCart: async (productId: string, quantity = 1, token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/cart/add`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`
			},
			body: JSON.stringify({ productId, quantity })
		});
		if (!response.ok) throw new Error('Failed to add item to cart');
		return response.json();
	},

	removeFromCart: async (productId: string, token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/cart/item/${productId}`, {
			method: 'DELETE',
			headers: { 'Authorization': `Bearer ${token}` }
		});
		if (!response.ok) throw new Error('Failed to remove item from cart');
		return response.json();
	}
};

// Order API functions
export const orderAPI = {
	getStoreConfig: async () => {
		const response = await fetch(`${API_BASE_URL}/api/orders/config`);
		if (!response.ok) throw new Error('Failed to fetch store config');
		return response.json();
	},

	updateStoreConfig: async (configData: any, token: string) => {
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

	createOrder: async (orderData: any, token?: string | null) => {
		const headers: Record<string, string> = {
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

	getMyOrders: async (token: string) => {
		const response = await fetch(`${API_BASE_URL}/api/orders/my-orders`, {
			headers: { 'Authorization': `Bearer ${token}` }
		});
		if (!response.ok) throw new Error('Failed to fetch my orders');
		return response.json();
	},

	getOrderById: async (orderId: string) => {
		const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);
		if (!response.ok) throw new Error('Order not found');
		return response.json();
	},

	// Paginated server-side (default 50, max 200); request the full page size.
	getAllOrdersAdmin: async (token: string, page = 1, limit = 200) => {
		const response = await fetch(
			`${API_BASE_URL}/api/orders/admin/all?page=${page}&limit=${limit}`,
			{ headers: { 'Authorization': `Bearer ${token}` } }
		);
		if (!response.ok) throw new Error('Failed to fetch admin orders');
		return response.json();
	},

	updateOrderStatusAdmin: async (orderId: string, updateData: any, token: string) => {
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

	createRazorpayOrder: async (data: { amount: number; orderId?: string }) => {
		const response = await fetch(`${API_BASE_URL}/api/orders/create-razorpay-order`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error('Failed to create Razorpay payment order');
		return response.json();
	},

	verifyRazorpayPayment: async (data: { orderId: string; razorpayPaymentId: string; razorpayOrderId: string; razorpaySignature: string }) => {
		const response = await fetch(`${API_BASE_URL}/api/orders/verify-razorpay-payment`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data)
		});
		if (!response.ok) throw new Error('Failed to verify Razorpay payment');
		return response.json();
	},

	deleteOrderAdmin: async (orderId: string, token: string) => {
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
