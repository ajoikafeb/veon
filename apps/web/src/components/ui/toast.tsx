"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const typeConfig: Record<ToastType, { icon: typeof CheckCircle; className: string }> = {
  success: {
    icon: CheckCircle,
    className: "border-success-200 dark:border-success-800 bg-success-50 dark:bg-success-900/20 text-success-800 dark:text-success-200",
  },
  error: {
    icon: AlertCircle,
    className: "border-danger-200 dark:border-danger-800 bg-danger-50 dark:bg-danger-900/20 text-danger-800 dark:text-danger-200",
  },
  warning: {
    icon: AlertTriangle,
    className: "border-warning-200 dark:border-warning-800 bg-warning-50 dark:bg-warning-900/20 text-warning-800 dark:text-warning-200",
  },
  info: {
    icon: Info,
    className: "border-info-200 dark:border-info-800 bg-info-50 dark:bg-info-900/20 text-info-800 dark:text-info-200",
  },
};

let globalAddToast: ((toast: Omit<Toast, "id">) => void) | null = null;

export function toast(options: Omit<Toast, "id">) {
  globalAddToast?.(options);
}

function ToastItem({ toast: t, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const config = typeConfig[t.type];
  const Icon = config.icon;
  const duration = t.duration ?? 4000;

  useEffect(() => {
    const timer = setTimeout(() => onRemove(t.id), duration);
    return () => clearTimeout(timer);
  }, [t.id, duration, onRemove]);

  return (
    <div
      className={cn(
        "flex items-start gap-3 w-80 p-4 rounded-xl border shadow-lg animate-slide-in-right max-w-[calc(100vw-2rem)]",
        config.className
      )}
      role="alert"
    >
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{t.title}</p>
        {t.message && <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{t.message}</p>}
        {t.action && (
          <button
            onClick={t.action.onClick}
            className="mt-2 text-sm font-medium underline underline-offset-2 hover:no-underline cursor-pointer"
          >
            {t.action.label}
          </button>
        )}
      </div>
      <button
        onClick={() => onRemove(t.id)}
        className="shrink-0 p-0.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2, 10);
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    globalAddToast = addToast;
    return () => {
      globalAddToast = null;
    };
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-toast flex flex-col gap-2" aria-live="assertive">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
