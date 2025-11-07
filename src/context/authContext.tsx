import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosClient from '../apis/axiosClient';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  name?: string;
  email: string;
  password: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  loading: boolean;
  error?: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const TOKEN_KEY = 'authToken';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const saveToken = useCallback(async (token: string | null) => {
    if (token) {
      await AsyncStorage.setItem(TOKEN_KEY, token);
      setIsAuthenticated(true);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setIsAuthenticated(false);
    }
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setLoading(true);
      setError(null);
      try {
        const resp = await axiosClient.post('/auth/login', credentials);
        const token = resp?.data?.token;
        if (!token) throw new Error('No token returned from server');
        await saveToken(token);
      } catch (err: any) {
        setError(err?.response?.data?.message || err.message || 'Login failed');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [saveToken],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      setLoading(true);
      setError(null);
      try {
        const resp = await axiosClient.post('/auth/register', data);
        const token = resp?.data?.token;
        if (!token) throw new Error('No token returned from server');
        await saveToken(token);
      } catch (err: any) {
        setError(
          err?.response?.data?.message || err.message || 'Register failed',
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [saveToken],
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Optionally inform the server about logout. If your API has an endpoint, call it here.
      await saveToken(null);
    } catch (err: any) {
      setError(err?.message || 'Logout failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [saveToken]);

  // On mount, check for token in storage
  useEffect(() => {
    let cancelled = false;
    const restore = async () => {
      setLoading(true);
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (!cancelled) {
          setIsAuthenticated(!!token);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to restore auth');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  const value: AuthContextType = {
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
