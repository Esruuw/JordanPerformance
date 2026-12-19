import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUser, RoleName } from '../types/epms';
import { ApiError, epmsApi, setUnauthorizedHandler } from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredUser(): AuthUser | null {
  const saved = localStorage.getItem('jrh_auth');
  if (!saved) return null;
  try {
    const parsed = JSON.parse(saved) as AuthUser;
    if (!parsed?.token) return null;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem('jrh_auth');
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem('jrh_auth');
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => loadStoredUser());

  const logout = useCallback(() => {
    localStorage.removeItem('jrh_auth');
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const refreshPermissions = () => void epmsApi.getMyPermissions().then((permissions) => {
      if (!active) return;
      setUser((current) => {
        if (!current) return current;
        const updated = { ...current, permissions };
        localStorage.setItem('jrh_auth', JSON.stringify(updated));
        return updated;
      });
    }).catch(() => undefined);
    refreshPermissions();
    const interval = window.setInterval(refreshPermissions, 30_000);
    window.addEventListener('focus', refreshPermissions);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshPermissions);
    };
  }, [user?.token]);

  const login = async (username: string, password: string) => {
    try {
      const res = await epmsApi.login(username, password);
      const authUser: AuthUser = {
        token: res.token,
        userId: res.userId,
        username: res.username,
        email: res.email,
        roles: (res.roles as RoleName[]) || [],
        permissions: res.permissions || {},
        expiresAt: res.expiresAt,
      };
      localStorage.setItem('jrh_auth', JSON.stringify(authUser));
      setUser(authUser);
      return { ok: true };
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.status === 401
            ? 'Invalid username or password.'
            : err.message
          : 'Unable to reach the backend server. Ensure Backend is running on port 5162.';
      return { ok: false, error: message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
