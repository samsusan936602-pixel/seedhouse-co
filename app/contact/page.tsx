"use client";

import { useState } from "react";
import { MapPin, Mail, Check } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Contact Us</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">Questions about seeds, orders, or gardening? Send us a message.</p>

      <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_18rem]">
        <div>
          {sent ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-glow)]"><Check size={24} className="text-[var(--accent)]" /></div>
              <p className="text-sm font-semibold text-[var(--forest)]">Please finish sending in your email app. If it did not open, email support@ericmavora.com directly.</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`${form.message}\n\nFrom: ${form.name} <${form.email}>`)}`; setSent(true); }} className="space-y-4">
              <input required aria-label="Your name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full input-brand rounded-lg px-4 py-3" />
              <input type="email" required aria-label="Email address" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full input-brand rounded-lg px-4 py-3" />
              <input required aria-label="Subject" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full input-brand rounded-lg px-4 py-3" />
              <textarea required aria-label="Your message" placeholder="Your message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full input-brand rounded-lg px-4 py-3" />
              <button type="submit" className="btn-primary rounded-full px-6 py-3 text-sm">Open Email App</button>
            </form>
          )}
        </div>

        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div>
              <p className="font-semibold text-[var(--forest)]">Address</p>
              <p className="text-[var(--text-secondary)]">{siteConfig.address.street}</p>
              <p className="text-[var(--text-secondary)]">{siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div><p className="font-semibold text-[var(--forest)]">Email</p><p className="text-[var(--text-secondary)]">{siteConfig.email}</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
