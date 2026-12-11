import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi, setTokens, clearTokens, getAccessToken } from '../lib/api';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'instructor';
  avatar?: string;
  bio?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; role?: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (u: Partial<AuthUser>) => void;
  completeOAuthLogin: (accessToken: string, refreshToken: string) => Promise<AuthUser>;
  isAuthenticated: boolean;
  isInstructor: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      authApi.getMe()
        .then((res: any) => setUser(res.data))
        .catch(() => clearTokens())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Listen for forced logout (token expired and refresh failed)
  useEffect(() => {
    const handler = () => { setUser(null); };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  const login = async (email: string, password: string) => {
    const res: any = await authApi.login({ email, password });
    setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
  };

  const register = async (data: any) => {
    const res: any = await authApi.register(data);
    setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
  };

  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    clearTokens();
    setUser(null);
  };

  const updateUser = (updates: Partial<AuthUser>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  // ==========================================
  // FIXED: used by the new /auth/callback page after a successful
  // Google/GitHub sign-in redirect. The backend already issued real JWTs
  // (in the URL), we just need to store them and load the profile like a
  // normal login.
  // ==========================================
  const completeOAuthLogin = async (accessToken: string, refreshToken: string) => {
    setTokens(accessToken, refreshToken);
    const res: any = await authApi.getMe();
    setUser(res.data);
    return res.data as AuthUser;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        completeOAuthLogin,
        isAuthenticated: !!user,
        isInstructor: user?.role === 'instructor',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}