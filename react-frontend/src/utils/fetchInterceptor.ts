import { getAccessToken, setAccessToken, clearAccessToken, getCsrfToken } from './authToken';

const originalFetch = window.fetch;

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

window.fetch = async function (input: RequestInfo | URL, init?: RequestInit) {
  // 1. Perform the original request
  let response = await originalFetch(input, init);

  // 2. If response is 401 (Unauthorized), try to refresh token and retry
  if (response.status === 401) {
    const urlString = typeof input === 'string' ? input : (input instanceof Request ? input.url : String(input));

    // Bypass interception for authentication/login/refresh/logout endpoints to avoid infinite loops
    if (
      urlString.includes('/auth/check-auth') || 
      urlString.includes('/auth/refresh-token') || 
      urlString.includes('/auth/login') ||
      urlString.includes('/auth/logout') ||
      urlString.includes('/users/google-login')
    ) {
      return response;
    }

    if (!isRefreshing) {
      isRefreshing = true;

      try {
        // Check if user role requires admin refresh endpoint
        const storedUser = localStorage.getItem('user');
        let isAdmin = false;
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            isAdmin = parsed.role === 'super_admin' || parsed.role === 'sub_admin';
          } catch (e) {}
        }

        const refreshEndpoint = isAdmin ? '/api/admin/auth/refresh-token' : '/api/auth/refresh-token';

        // Detect backend URL base
        const hostname = window.location.hostname;
        let backendUrl = 'http://localhost:9501';
        if (hostname === 'typinghub.in' || hostname === 'www.typinghub.in') {
          backendUrl = 'https://typinghub.in';
        } else if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
          backendUrl = `https://${hostname}`;
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        const csrfToken = getCsrfToken();
        if (csrfToken) {
          headers['X-CSRF-Token'] = csrfToken;
        }

        // Call the refresh token endpoint
        const refreshResponse = await originalFetch(`${backendUrl}${refreshEndpoint}`, {
          method: 'POST',
          credentials: 'include',
          headers
        });

        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          if (data.success && data.accessToken) {
            setAccessToken(data.accessToken);
            isRefreshing = false;
            onRefreshed(data.accessToken);
          } else {
            throw new Error('No access token in response');
          }
        } else {
          throw new Error('Refresh endpoint returned error status');
        }
      } catch (error) {
        isRefreshing = false;
        refreshSubscribers = [];
        
        // Log out user
        clearAccessToken();
        localStorage.removeItem('user');
        
        // Redirect to login page if we are on a protected route
        if (
          !window.location.pathname.startsWith('/login') && 
          window.location.pathname !== '/' &&
          window.location.pathname !== '/typing-test'
        ) {
          window.location.href = '/login';
        }
        
        return response;
      }
    }

    // 3. Return promise that will resolve once token refresh finishes
    return new Promise<Response>((resolve) => {
      subscribeTokenRefresh((newToken) => {
        const newInit = { ...init };
        
        // Prepare new headers containing the updated Bearer token
        const newHeaders = new Headers(newInit.headers);
        newHeaders.set('Authorization', `Bearer ${newToken}`);
        newInit.headers = newHeaders;
        
        resolve(originalFetch(input, newInit));
      });
    });
  }

  return response;
};
