import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { api, ApiError } from '../lib/api';
import { queryClient } from '../lib/query-client';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  login: (user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const revision = useRef(0);
  const refreshUser = useCallback(async () => {
    const requestRevision = ++revision.current;
    try {
      const user = await api.get<User>('/auth/me');
      if (requestRevision === revision.current) setState({ user, isLoading: false, isAuthenticated: true });
    } catch (error) {
      if (requestRevision !== revision.current) return;
      if (error instanceof ApiError && error.status === 401) setState({ user: null, isLoading: false, isAuthenticated: false });
      else setState(previous => ({ ...previous, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    // Authentication pages do not need a bootstrap session request. Starting one
    // while credentials are being submitted can race the new session cookie.
    const publicAuth = ['/login', '/forgot-password', '/reset-password'].includes(window.location.pathname);
    if (publicAuth) setState(previous => ({ ...previous, isLoading: false }));
    else void refreshUser();
    const expired = () => { void refreshUser(); };
    window.addEventListener("siddhi:session-expired", expired);
    return () => { revision.current++; window.removeEventListener("siddhi:session-expired", expired); };
  }, [refreshUser]);

  const login = useCallback((user: User) => {
    revision.current++;
    queryClient.clear();
    setState({ user, isLoading: false, isAuthenticated: true });
  }, []);

  const logout = useCallback(async () => {
    revision.current++;
    queryClient.clear();
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore errors during logout
    }
    setState({ user: null, isLoading: false, isAuthenticated: false });
    window.location.href = '/login';
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
