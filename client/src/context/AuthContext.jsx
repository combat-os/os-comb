import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import api from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('os_combat_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('os_combat_user');
    return raw ? JSON.parse(raw) : null;
  });

  // Debug: log perubahan token dan user
  useEffect(() => {
    console.log('[AuthContext] token:', token);
    console.log('[AuthContext] user:', user);
  }, [token, user]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const restore = async () => {
      if (!token) {
        setReady(true);
        return;
      }
      try {
        const { data } = await api.get('/api/auth/me');
        setUser(data.user);
      } catch (_error) {
        localStorage.removeItem('os_combat_token');
        localStorage.removeItem('os_combat_user');
        setToken(null);
        setUser(null);
      } finally {
        setReady(true);
      }
    };

    restore();
  }, [token]);

  const login = (payload) => {
    localStorage.setItem('os_combat_token', payload.token);
    localStorage.setItem('os_combat_user', JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
    console.log('[AuthContext] login() dipanggil, payload:', payload);
  };

  const logout = () => {
    localStorage.removeItem('os_combat_token');
    localStorage.removeItem('os_combat_user');
    setToken(null);
    setUser(null);
    console.log('[AuthContext] logout() dipanggil');
  };

  const value = useMemo(
    () => ({ token, user, ready, login, logout, isAuthenticated: Boolean(token && user) }),
    [token, user, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
