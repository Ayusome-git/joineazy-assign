import { useContext } from 'react';
import { UIContext, type UIContextValue } from '../context/uiContextInstance';

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return ctx;
}
