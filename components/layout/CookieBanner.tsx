"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) setShow(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem("cookie-consent", "necessary-only");
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-2xl"
        >
          <div className="glass-panel rounded-2xl border border-[var(--border)] p-5 shadow-xl">
            <div className="flex items-start gap-4">
              <p className="flex-1 text-sm leading-6 text-[var(--text-secondary)]">
                We use browser storage to save your cart and local profile on this device. No tracking or analytics cookies are used at this time.
              </p>
              <button onClick={dismiss} className="shrink-0 rounded-lg bg-[var(--forest)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--forest-light)]">Got it</button>
              <button onClick={dismiss} className="shrink-0 p-1 text-[var(--text-muted)] hover:text-[var(--text)]" aria-label="Dismiss"><X size={18} /></button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
