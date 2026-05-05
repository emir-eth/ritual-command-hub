"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ToastVariant = "success" | "error";

type ToastItem = { id: number; message: string; variant: ToastVariant };

type ToastContextValue = {
  notify: (message: string) => void;
  notifyError: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DISMISS_MS: Record<ToastVariant, number> = {
  success: 3500,
  error: 5200,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, variant: ToastVariant) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setItems((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, DISMISS_MS[variant]);
  }, []);

  const notify = useCallback((message: string) => push(message, "success"), [push]);
  const notifyError = useCallback((message: string) => push(message, "error"), [push]);

  const value = useMemo(() => ({ notify, notifyError }), [notify, notifyError]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex max-w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
        aria-live="polite"
        aria-relevant="additions text"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={
              t.variant === "success"
                ? "pointer-events-auto rounded-lg border border-emerald-500/25 bg-[#0a0f12]/95 px-3 py-2.5 font-mono text-[12px] leading-snug text-emerald-100/95 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] backdrop-blur-md"
                : "pointer-events-auto rounded-lg border border-rose-500/30 bg-[#140a0c]/95 px-3 py-2.5 font-mono text-[12px] leading-snug text-rose-100/95 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] backdrop-blur-md"
            }
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
