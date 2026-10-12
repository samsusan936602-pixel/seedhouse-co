"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const FAQS = [
  { cat: "Orders", q: "How long until my order ships?", a: "Orders are processed within 1-2 business days. You will receive a tracking number once your order ships." },
  { cat: "Orders", q: "Can I modify or cancel my order?", a: "If your order has not shipped yet, contact us at support@ericmavora.com and we will do our best to accommodate changes." },
  { cat: "Orders", q: "Do I need an account to order?", a: "No. You can checkout as a guest without creating an account. An account is optional and only needed if you want to track orders or save your address." },
  { cat: "Shipping", q: "Do you ship internationally?", a: "No. We currently ship only within the United States, including APO/FPO addresses and Hawaii/Alaska (with surcharge)." },
  { cat: "Shipping", q: "How much does shipping cost?", a: `Standard shipping is $7.95. Orders over $75 ship free. The current checkout displays standard shipping estimates.` },
  { cat: "Shipping", q: "Do you ship to PO Boxes?", a: "Yes, we ship to PO Boxes via USPS. Select standard shipping at checkout." },
  { cat: "Returns", q: "What is your return policy?", a: `We offer a 7-day return window for eligible items. Unopened seed packets and unused tools can be returned. See our Returns page for details.` },
  { cat: "Returns", q: "Can I return opened seed packets?", a: "No. For biosecurity reasons, opened seed packets are non-returnable. If seeds fail to germinate, contact us within 30 days for a replacement." },
  { cat: "Products", q: "Are your seeds non-GMO?", a: "Yes. All seeds we carry are non-GMO and untreated. Many varieties are open-pollinated or heirloom." },
  { cat: "Products", q: "Do you sell organic seeds?", a: "Some varieties are certified organic. Check the product specifications on each product page for organic certification status." },
  { cat: "Seeds", q: "How do I store seeds?", a: "Store seeds in a cool, dry place. A sealed container in the refrigerator works well. Most seeds remain viable for 2-5 years when stored properly." },
  { cat: "Seeds", q: "What is the germination rate?", a: "Germination rates vary by variety and are listed on each seed product page. We test germination annually and update the specifications accordingly." },
  { cat: "Seeds", q: "When should I plant my seeds?", a: "Planting timing depends on your USDA zone and the specific variety. Check the product page for sun requirements and days to maturity, and consult our Garden Guide for zone-specific timing." },
  { cat: "Account", q: "How do I create an account?", a: 'Click the user icon in the header and select "Create Account." You will need your name, email, and a password.' },
  { cat: "Account", q: "I forgot my password. What do I do?", a: "Profiles exist only in the browser where you registered. There is no email password recovery. Clear this site’s browser data to remove a forgotten profile and register again." },
  { cat: "Account", q: "How do I track my order?", a: "After payment, checkout displays the verified order status and an order reference. Contact support@ericmavora.com with that reference for fulfillment and shipment updates." },
  { cat: "Products", q: "Do you sell gift cards?", a: "Not at this time." },
  { cat: "Products", q: "Can I buy in bulk?", a: "For bulk seed orders, contact us at support@ericmavora.com with your requirements." },
];

const CATEGORIES = [...new Set(FAQS.map((f) => f.cat))];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Frequently Asked Questions</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">Can&apos;t find what you are looking for? <Link href="/contact" className="text-[var(--accent)] hover:underline">Contact us</Link>.</p>

      <div className="mt-10 space-y-8">
        {CATEGORIES.map((cat) => (
          <div key={cat}>
            <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--forest)]">{cat}</h2>
            <div className="mt-3 divide-y divide-[var(--border)]">
              {FAQS.map((faq, i) => {
                if (faq.cat !== cat) return null;
                const isOpen = open === i;
                return (
                  <div key={i}>
                    <button onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center justify-between py-4 text-left">
                      <span className="text-sm font-semibold text-[var(--forest)]">{faq.q}</span>
                      <ChevronDown size={18} className={`shrink-0 text-[var(--accent)] transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                          <p className="pb-4 text-sm leading-6 text-[var(--text-secondary)]">{faq.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
