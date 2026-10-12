"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, User, Sprout } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks, categories } from "@/config/site";
import { useCartStore } from "@/lib/store/cart";
import { useAuthStore } from "@/lib/store/auth";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const openCart = useCartStore((s) => s.openCart);
  const user = useAuthStore((s) => s.user);
  const refreshPrices=useCartStore(s=>s.refreshPrices);
  useEffect(()=>{void refreshPrices();},[refreshPrices]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "glass-panel shadow-sm" : "bg-[var(--bg)]"}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 -ml-2" aria-label="Open menu">
                <Menu size={22} />
              </button>
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--forest)]">
                  <Sprout size={18} className="text-[var(--accent)]" />
                </span>
                <span className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">Eric Mavora</span>
              </Link>
            </div>

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--forest)]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href={user ? "/account" : "/login"}
                className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                aria-label={user ? "Account" : "Sign in"}
              >
                <User size={20} className="text-[var(--text-secondary)]" />
              </Link>
              <button
                onClick={openCart}
                className="relative p-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                aria-label={`Open cart (${cartCount} items)`}
              >
                <ShoppingBag size={20} className="text-[var(--text-secondary)]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="absolute left-0 top-0 bottom-0 w-72 bg-[var(--bg)] shadow-xl overflow-y-auto"
            >
              <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                <span className="font-[var(--font-display)] text-lg font-semibold text-[var(--forest)]">Menu</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>
              <nav className="p-4 space-y-1">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="block px-4 py-3 rounded-lg text-sm font-medium hover:bg-[var(--bg-secondary)]">
                    {link.label}
                  </Link>
                ))}
                <div className="my-3 border-t border-[var(--border)]" />
                {categories.map((cat) => (
                  <Link key={cat.id} href={`/shop?cat=${cat.slug}`} className="block px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--forest)]">
                    {cat.name}
                  </Link>
                ))}
                <div className="my-3 border-t border-[var(--border)]" />
                <Link href={user ? "/account" : "/login"} className="block px-4 py-3 rounded-lg text-sm font-medium hover:bg-[var(--bg-secondary)]">
                  {user ? "My Account" : "Sign In"}
                </Link>
                <Link href="/contact" className="block px-4 py-3 rounded-lg text-sm font-medium hover:bg-[var(--bg-secondary)]">Contact</Link>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
