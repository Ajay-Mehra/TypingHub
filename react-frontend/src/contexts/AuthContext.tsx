import React, { createContext, useContext, useState, useEffect, startTransition } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';
import {
  clearAccessToken, getAccessToken, getCsrfToken, setAccessToken, getStoredUser, setStoredUser, clearStoredUser,
  getAdminAccessToken, getAdminStoredUser, clearAdminSession, isAdminPath, isAdminRole
} from '../utils/authToken';

const isDev = process.env.NODE_ENV === 'development';

interface User {
  id: string;
  _id?: string; // MongoDB ID (optional for compatibility)
  email: string;
  name?: string;
  mobile?: string;
  createdAt?: string;
  role: string;
  hasPaid?: boolean;
  departments?: string[];
  isDefaultAdmin?: boolean;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // True when a public page shows the admin panel's session (no student
  // session in this browser). Such a session is read-only here: it is never
  // refreshed or cleared from a public page except by an explicit logout.
  const [adminFromPanel, setAdminFromPanel] = useState(false);

  const refreshToken = async (): Promise<string | null> => {
    // setAccessToken() on a public page writes the student key, so an admin
    // token must not be refreshed from here.
    if (adminFromPanel && !isAdminPath()) return null;
    try {
      const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
      const endpoint = isAdmin ? '/admin/auth/refresh-token' : '/auth/refresh-token';

      const response = await axios.post(
        `${API_CONFIG.BASE_URL}${endpoint}`,
        {},
        {
          withCredentials: true,
          headers: {
            'X-CSRF-Token': getCsrfToken() || ''
          }
        }
      );

      if (response.data.success && response.data.accessToken) {
        setAccessToken(response.data.accessToken);
        return response.data.accessToken;
      }
      return null;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return null;
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        let token = getAccessToken();
        let storedUser = getStoredUser();
        // No student session on a public page: an admin signed in to the
        // admin panel in this browser is shown as that admin (super admins see
        // every course unlocked), after the server confirms the admin token.
        let viaAdminPanel = false;
        if (!(storedUser && token) && !isAdminPath()) {
          const adminToken = getAdminAccessToken();
          const adminUser = getAdminStoredUser();
          if (adminToken && adminUser) {
            token = adminToken;
            storedUser = adminUser;
            viaAdminPanel = true;
          }
        }
        // Clears the session this check was about. An admin session seen from
        // a public page is only hidden here, never deleted.
        const dropSession = () => {
          if (!viaAdminPanel) {
            clearAccessToken();
            clearStoredUser();
          }
          setAdminFromPanel(false);
          setIsAuthenticated(false);
          setUser(null);
        };

        if (storedUser && token) {
          // localStorage is attacker-writable, so the cached role is used ONLY
          // to pick which check-auth endpoint to call. The authoritative user
          // (including its role) always comes from the server response below.
          let parsedUser: any = null;
          try {
            parsedUser = JSON.parse(storedUser);
          } catch {
            // Corrupt cache: drop it rather than throwing out of the effect.
            clearStoredUser();
          }

          if (!parsedUser || (viaAdminPanel && !isAdminRole(parsedUser.role))) {
            dropSession();
            return;
          }

          // Optimistically restore so a refresh does not flash the logged-out UI.
          setIsAuthenticated(true);
          setUser(parsedUser);
          setAdminFromPanel(viaAdminPanel);

          const isAdmin = parsedUser.role === 'super_admin' || parsedUser.role === 'sub_admin';
          const endpoint = isAdmin ? '/admin/auth/check-auth' : '/auth/check-auth';

          if (token) {
            try {
              const response = await axios.get(
                `${API_CONFIG.BASE_URL}${endpoint}`,
                {
                  headers: { 'Authorization': `Bearer ${token}` },
                  withCredentials: true
                }
              );
              if (response.data.success && response.data.user) {
                // Server-confirmed identity replaces the cached copy, so an
                // edited localStorage role cannot survive this point.
                if (viaAdminPanel && !isAdminRole(response.data.user.role)) {
                  dropSession();
                } else {
                  setUser(response.data.user);
                  // The admin panel owns its cached copy; a public page
                  // would write it under the student key.
                  if (!viaAdminPanel) setStoredUser(JSON.stringify(response.data.user));
                }
              } else {
                // A 200 that does not confirm the session is still a failed
                // verification; it previously left the optimistic (cached)
                // admin identity in place.
                dropSession();
              }
            } catch (error) {
              console.warn('Background auth check failed:', error);
              const status = axios.isAxiosError(error) ? error.response?.status : undefined;
              const isNetworkError = axios.isAxiosError(error) && !error.response;

              // Only a genuine network failure is allowed to keep the
              // optimistic session. Any HTTP response other than success —
              // 401, 403, 404, 500 — means the server did not vouch for this
              // identity, and previously anything except 401/403 left a
              // localStorage-supplied admin role active in the UI.
              if (!isNetworkError && status !== undefined) {
                dropSession();
              }
            }
          }
        } else {
          clearAccessToken();
          clearStoredUser();
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        // Bootstrap can finish while Home's snapshot boundaries are still
        // hydrating. Let hydration finish before publishing loading completion.
        startTransition(() => setIsLoading(false));
      }
    };

    checkAuth();
  }, []);

  const login = (token: string, userData: User) => {
    if (isDev) console.log('AuthContext: login called');
    setAdminFromPanel(false);

    setAccessToken(token);
    setStoredUser(JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const logout = async () => {
    // Signing out of an admin session shown on a public page ends that admin
    // session (the token is read from the admin keys, not the page's keys).
    const panelSession = adminFromPanel && !isAdminPath();
    try {
      const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
      const endpoint = isAdmin ? '/admin/auth/logout' : '/auth/logout';
      const bearer = panelSession ? getAdminAccessToken() : getAccessToken();

      await axios.post(
        `${API_CONFIG.BASE_URL}${endpoint}`,
        {},
        {
          withCredentials: true,
          headers: {
            'Authorization': `Bearer ${bearer || ''}`,
            'X-CSRF-Token': getCsrfToken() || ''
          }
        }
      );
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      if (panelSession) clearAdminSession();
      clearAccessToken();
      clearStoredUser();
      setAdminFromPanel(false);
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin: user?.role === 'super_admin' || user?.role === 'sub_admin',
        user,
        token: getAccessToken(),
        isLoading,
        login,
        logout,
        refreshToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
