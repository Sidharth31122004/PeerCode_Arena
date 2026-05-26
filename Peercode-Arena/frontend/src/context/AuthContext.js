import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

// Current token version — bump this whenever JWT secret changes
// This forces all users with old tokens to re-login cleanly
const TOKEN_VERSION = 'v3';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const setTokens = (token, refreshToken) => {
    localStorage.setItem('token', token);
    localStorage.setItem('tokenVersion', TOKEN_VERSION);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const clearTokens = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenVersion');
    delete api.defaults.headers.common['Authorization'];
  };

  const tryRefresh = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return false;
    try {
      const res = await api.post('/auth/refresh', { refreshToken });
      setTokens(res.data.token, res.data.refreshToken);
      setUser(res.data.user);
      return true;
    } catch {
      clearTokens();
      setUser(null);
      return false;
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      // Check if token was from an older version (different secret) — clear it
      const storedVersion = localStorage.getItem('tokenVersion');
      if (storedVersion !== TOKEN_VERSION) {
        // Old token from before secret change — clear everything silently
        clearTokens();
        setLoading(false);
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      try {
        const res = await api.post('/auth/verify', { token });
        if (res.data.valid && res.data.user) {
          setUser(res.data.user);
        } else {
          await tryRefresh();
        }
      } catch (err) {
        const refreshed = await tryRefresh();
        if (!refreshed && err.response) {
          clearTokens();
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [tryRefresh]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setTokens(res.data.token, res.data.refreshToken);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password });
    setTokens(res.data.token, res.data.refreshToken);
    setUser(res.data.user);
    return res.data;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, tryRefresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
