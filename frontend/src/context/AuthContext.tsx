import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../services/api';
import {
  fetchCurrentUser,
  loginRequest,
  registerRequest,
  type LoginPayload,
  type RegisterPayload,
} from '../services/auth.service';
import type { User } from '../types';
import { AuthContext, type AuthContextValue } from './authContextInstance';

function readStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStoredToken());
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(() =>
    Boolean(readStoredToken())
  );

  const logout = useCallback(() => {
    writeStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    if (!token) return;

    let active = true;
    fetchCurrentUser()
      .then((verifiedUser) => {
        if (!active) return;
        setUser(verifiedUser);
      })
      .catch(() => {
        if (!active) return;
        writeStoredToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const res = await loginRequest(payload);
    writeStoredToken(res.token);
    setToken(res.token);
    setUser(res.user);
    setIsInitializing(false);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const res = await registerRequest(payload);
      writeStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
      setIsInitializing(false);
      return res.user;
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isInitializing, login, register, logout }),
    [user, token, isInitializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
