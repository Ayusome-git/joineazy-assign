import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Theme } from '../types';
import { UIContext, type ToastMessage, type UIContextValue } from './uiContextInstance';

const THEME_STORAGE_KEY = 'joineazy_assign_theme_v1';

function getInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({ id: Date.now(), message, type });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const value = useMemo<UIContextValue>(
    () => ({ theme, toast, toggleTheme, showToast, dismissToast }),
    [theme, toast, toggleTheme, showToast, dismissToast]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
