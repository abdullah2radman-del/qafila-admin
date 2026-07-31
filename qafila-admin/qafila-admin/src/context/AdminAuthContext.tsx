'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as api from '@/lib/api';

interface AdminAuthState {
  user: any | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('qafila_admin_token');
    if (saved) {
      api.getMe(saved)
        .then((u) => {
          if (u.role === 'admin' || u.role === 'staff') {
            setToken(saved);
            setUser(u);
          } else {
            localStorage.removeItem('qafila_admin_token');
          }
        })
        .catch(() => localStorage.removeItem('qafila_admin_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (identifier: string, password: string) => {
    const res = await api.login(identifier, password);
    if (res.user.role !== 'admin' && res.user.role !== 'staff') {
      throw new Error('هذا الحساب لا يملك صلاحية الوصول للوحة التحكم');
    }
    localStorage.setItem('qafila_admin_token', res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('qafila_admin_token');
    setToken(null);
    setUser(null);
  };

  return <AdminAuthContext.Provider value={{ user, token, loading, login, logout }}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth يجب أن يُستخدم داخل AdminAuthProvider');
  return ctx;
}
