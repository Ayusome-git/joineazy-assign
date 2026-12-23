import { createContext } from 'react';
import type { Theme } from '../types';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export interface UIContextValue {
  theme: Theme;
  toast: ToastMessage | null;
  toggleTheme: () => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
  dismissToast: () => void;
}

export const UIContext = createContext<UIContextValue | undefined>(undefined);
