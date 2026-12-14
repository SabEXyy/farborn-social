import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshUnread = useCallback(async () => {
    const token = localStorage.getItem('farborn_token');
    if (!token) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const data = await apiFetch('/notifications');
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // ignore
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem('farborn_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiFetch('/auth/me');
      setUser(data.user);
      refreshUnread();
      return data.user;
    } catch {
      localStorage.removeItem('farborn_token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [refreshUnread]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (credentials) => {
    const data = await apiFetch('/auth/login', { method: 'POST', body: credentials });
    localStorage.setItem('farborn_token', data.token);
    setUser(data.user);
    refreshUnread();
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiFetch('/auth/register', { method: 'POST', body: payload });
    localStorage.setItem('farborn_token', data.token);
    setUser(data.user);
    setUnreadNotifications(0);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // client clears token regardless
    }
    localStorage.removeItem('farborn_token');
    setUser(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshMe,
        unreadNotifications,
        setUnreadNotifications,
        refreshUnread,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
