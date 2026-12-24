import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  title?: string;
  message: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastInput {
  title?: string;
  message: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (input: ToastInput) => string;
  dismissToast: (id: string) => void;
  success: (message: string, title?: string) => string;
  error: (message: string, title?: string) => string;
  warning: (message: string, title?: string) => string;
  info: (message: string, title?: string) => string;
}

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  // Clean up all pending auto-dismiss timers on unmount to prevent leaks
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = timersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, variant = 'info', duration = 4000 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const item: ToastItem = { id, title, message, variant, duration };
      setToasts((prev) => {
        const trimmed = prev.slice(-4);
        const removed = prev.slice(0, Math.max(0, prev.length - 4));
        removed.forEach((old) => {
          const oldTimer = timersRef.current.get(old.id);
          if (oldTimer !== undefined) {
            window.clearTimeout(oldTimer);
            timersRef.current.delete(old.id);
          }
        });
        return [...trimmed, item];
      });
      if (duration > 0) {
        const timerId = window.setTimeout(() => dismissToast(id), duration);
        timersRef.current.set(id, timerId);
      }
      return id;
    },
    [dismissToast]
  );

  const success = useCallback(
    (message: string, title?: string) => showToast({ message, title, variant: 'success' }),
    [showToast]
  );
  const error = useCallback(
    (message: string, title?: string) => showToast({ message, title, variant: 'error', duration: 5500 }),
    [showToast]
  );
  const warning = useCallback(
    (message: string, title?: string) => showToast({ message, title, variant: 'warning' }),
    [showToast]
  );
  const info = useCallback(
    (message: string, title?: string) => showToast({ message, title, variant: 'info' }),
    [showToast]
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, showToast, dismissToast, success, error, warning, info }),
    [toasts, showToast, dismissToast, success, error, warning, info]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
