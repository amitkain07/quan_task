"use client"

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { FaCircleExclamation } from "react-icons/fa6";

// Simple toast provider — no external deps. Place this file at:
// libs/ui-components/src/components/ui/ToastProvider.tsx

type Toast = {
  id: string;
  message: string;
  type?: 'info' | 'success' | 'error';
};

type ToastContextValue = {
  push: (t: Omit<Toast, 'id'>) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    const toast: Toast = { id, ...t };
    setToasts((s) => [...s, toast]);
    // auto remove
    setTimeout(() => {
      setToasts((s) => s.filter((x) => x.id !== id));
    }, 4500);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="fixed top-6 right-6 z-[99999] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-lg shadow-md max-w-sm text-sm flex items-center gap-3 ${
              t.type === 'error' ? 'bg-red-500 text-white' : t.type === 'success' ? 'bg-green-50 text-green-800 border border-green-100' : 'bg-white text-slate-800 border'
            }`}
          >
            <div className="flex gap-2 items-center">
              {t.type === 'error' && <FaCircleExclamation color='white' />}
                {t.message}
            </div>
            <button
              className="opacity-60 hover:opacity-100"
              onClick={() => setToasts((s) => s.filter((x) => x.id !== t.id))}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
