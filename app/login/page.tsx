"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = await login(email, password);
    if (ok) router.push("/account");
    else setError("No matching local profile. Check your credentials and use the browser where you registered.");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[var(--forest)]">Sign In</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">You can also checkout without an account.</p>

      {error && <div className="mt-4 rounded-lg bg-[var(--danger)]/10 p-3 text-sm text-[var(--danger)]">{error}</div>}

      <p className="mt-4 text-sm text-[var(--text-secondary)]">Your profile stays in this browser on this device. No account data is sent to our server. Use a unique password; there is no email recovery or cross-device sign-in.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--forest)]">Email</label>
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <Mail size={18} className="text-[var(--text-muted)]" />
            <input type="email" id="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 bg-transparent text-sm outline-none" />
          </div>
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[var(--forest)]">Password</label>
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <Lock size={18} className="text-[var(--text-muted)]" />
            <input type="password" id="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="flex-1 bg-transparent text-sm outline-none" />
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="w-full btn-primary rounded-full py-3 text-sm disabled:opacity-50">
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        Don&apos;t have an account? <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">Register</Link>
      </p>
    </div>
  );
}
