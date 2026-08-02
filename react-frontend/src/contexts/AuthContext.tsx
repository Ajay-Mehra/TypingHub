import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { API_CONFIG } from '../config/api';
import { clearAccessToken, getAccessToken, getCsrfToken, setAccessToken } from '../utils/authToken';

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

  const refreshToken = async (): Promise<string | null> => {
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
        const token = getAccessToken();
        const storedUser = localStorage.getItem('user');

        if (storedUser && token) {
          const parsedUser = JSON.parse(storedUser);
          // Instantly restore session from localStorage so refresh never logs user out
          setIsAuthenticated(true);
          setUser(parsedUser);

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
                setUser(response.data.user);
                localStorage.setItem('user', JSON.stringify(response.data.user));
              }
            } catch (error) {
              console.warn('Background auth check failed:', error);
              if (
                axios.isAxiosError(error) && 
                error.response && 
                (error.response.status === 401 || error.response.status === 403)
              ) {
                clearAccessToken();
                localStorage.removeItem('user');
                setIsAuthenticated(false);
                setUser(null);
              }
            }
          }
        } else {
          clearAccessToken();
          localStorage.removeItem('user');
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = (token: string, userData: User) => {
    if (isDev) console.log('AuthContext: login called');

    setAccessToken(token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const logout = async () => {
    try {
      const isAdmin = user?.role === 'super_admin' || user?.role === 'sub_admin';
      const endpoint = isAdmin ? '/admin/auth/logout' : '/auth/logout';

      await axios.post(
        `${API_CONFIG.BASE_URL}${endpoint}`,
        {},
        {
          withCredentials: true,
          headers: {
            'Authorization': `Bearer ${getAccessToken() || ''}`,
            'X-CSRF-Token': getCsrfToken() || ''
          }
        }
      );
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAccessToken();
      localStorage.removeItem('user');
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
