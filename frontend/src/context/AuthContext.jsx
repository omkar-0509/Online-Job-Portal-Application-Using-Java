import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistSession = useCallback((authResponse) => {
    const nextUser = {
      id: authResponse.userId,
      email: authResponse.email,
      fullName: authResponse.fullName,
      role: authResponse.role,
    };
    localStorage.setItem(TOKEN_STORAGE_KEY, authResponse.accessToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(authResponse.accessToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setLoading(false);
      return null;
    }
    try {
      const summary = await authService.getCurrentUser();
      const nextUser = {
        id: summary.id,
        email: summary.email,
        fullName: summary.fullName,
        phone: summary.phone,
        role: summary.role,
        status: summary.status,
      };
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const authResponse = await authService.login(credentials);
      return persistSession(authResponse);
    },
    [persistSession]
  );

  const registerJobSeeker = useCallback(
    async (payload) => {
      const authResponse = await authService.registerJobSeeker(payload);
      return persistSession(authResponse);
    },
    [persistSession]
  );

  const registerEmployer = useCallback(
    async (payload) => {
      const authResponse = await authService.registerEmployer(payload);
      return persistSession(authResponse);
    },
    [persistSession]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      registerJobSeeker,
      registerEmployer,
      logout,
      refreshUser,
    }),
    [token, user, loading, login, registerJobSeeker, registerEmployer, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
