"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";

interface ToastItem { id: string; message: string; }
interface ToastContextValue { addToast: (message: string) => void; }
const ToastContext = createContext<ToastContextValue>({ addToast: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const addToast = useCallback((message: string) => {
    const id = Date.now().toString();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[80] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="flex items-center gap-3 rounded-xl bg-[var(--forest)] px-5 py-3 shadow-xl"
            >
              <Check size={18} className="text-[var(--accent)]" />
              <span className="text-sm font-medium text-white">{toast.message}</span>
              <button onClick={() => setToasts((t) => t.filter((x) => x.id !== toast.id))} aria-label="Dismiss toast">
                <X size={16} className="text-white/50 hover:text-white" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
