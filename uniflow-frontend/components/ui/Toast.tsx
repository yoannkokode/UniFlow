"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "./cn";

type ToastVariant = "success" | "error" | "info" | "warning";
type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
};

type ToastContextValue = {
  toast: (opts: Omit<Toast, "id" | "variant" | "duration"> & {
    variant?: ToastVariant;
    duration?: number;
  }) => void;
  success: (msg: string, description?: string) => void;
  error: (msg: string, description?: string) => void;
  info: (msg: string, description?: string) => void;
};

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider />");
  return ctx;
}

const variantStyles: Record<ToastVariant, { bar: string; icon: React.ReactNode }> = {
  success: {
    bar: "bg-green-500",
    icon: (
      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  error: {
    bar: "bg-red-500",
    icon: (
      <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  },
  info: {
    bar: "bg-sky-500",
    icon: (
      <svg className="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  warning: {
    bar: "bg-amber-500",
    icon: (
      <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = React.useCallback<ToastContextValue["toast"]>((opts) => {
    const id = Math.random().toString(36).slice(2);
    const duration = opts.duration ?? 4000;
    const variant = opts.variant ?? "info";
    setToasts((prev) => [...prev, { id, title: opts.title, description: opts.description, variant, duration }]);
    if (duration > 0) {
      window.setTimeout(() => dismiss(id), duration);
    }
  }, [dismiss]);

  const value = React.useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (title, description) => toast({ title, description, variant: "success" }),
      error: (title, description) => toast({ title, description, variant: "error" }),
      info: (title, description) => toast({ title, description, variant: "info" }),
    }),
    [toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-3 px-4 sm:bottom-8"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const s = variantStyles[t.variant];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95, transition: { duration: 0.15 } }}
                transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                role={t.variant === "error" ? "alert" : "status"}
                className={cn(
                  "pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl bg-white border border-slate-200 shadow-xl shadow-slate-900/10 flex items-start gap-3 pl-4 pr-3 py-3"
                )}
              >
                <div className={cn("absolute left-0 top-0 bottom-0 w-1", s.bar)} aria-hidden="true" />
                <div className="mt-0.5 flex-shrink-0">{s.icon}</div>
                <div className="flex-1 min-w-0">
                  {t.title && <p className="text-sm font-bold text-slate-900">{t.title}</p>}
                  {t.description && <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  className="text-slate-400 hover:text-slate-700 transition-colors flex-shrink-0"
                  aria-label="Fermer la notification"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
