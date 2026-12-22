
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';

import * as authService from '../services/auth.service.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch the latest user information from the backend
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.getMe();
      const latestUser = data.data.user;

      setUser(latestUser);

      return latestUser;
    } catch (error) {
      console.error('Failed to refresh user:', error);
      throw error;
    }
  }, []);

  // Check existing session
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await refreshUser();
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [refreshUser]);

  // Login
  const login = useCallback(async (credentials) => {
    const { data } = await authService.login(credentials);

    await refreshUser();

    return data;
  }, [refreshUser]);

  // Register
  const register = useCallback(async (userData) => {
    const { data } = await authService.register(userData);
    return data;
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  // Update user locally
  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        ...updates,
        profile: updates.profile
          ? {
              ...prev.profile,
              ...updates.profile,
            }
          : prev.profile,
      };
    });
  }, []);

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    register,
    updateUser,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return ctx;
};

export default AuthContext;
