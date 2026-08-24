import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Accessibility Statement — Seedhouse & Co." };

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Accessibility Statement</h1>
      <div className="prose-legal mt-8">
        <h2>Commitment to Accessibility</h2>
        <p>{siteConfig.legal.companyName} is committed to making our website accessible to all users, including those with disabilities. We aim to comply with the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA.</p>
        <h2>WCAG 2.1 AA Compliance</h2>
        <p>We follow WCAG 2.1 AA guidelines for: keyboard navigation, screen reader compatibility, color contrast ratios, text resizing, and form labels. We use semantic HTML and ARIA attributes where appropriate.</p>
        <h2>Known Limitations</h2>
        <p>Some third-party content (e.g., product images from suppliers) may not have complete alternative text. We are working to improve image descriptions across all product pages.</p>
        <h2>Assistive Technology</h2>
        <p>Our website is tested with popular screen readers (NVDA, VoiceOver) and keyboard-only navigation. We use focus-visible outlines and skip-to-content patterns.</p>
        <h2>Contact for Accessibility Issues</h2>
        <p>If you encounter an accessibility barrier, please contact us at {siteConfig.email} or {siteConfig.phone}. We will respond within 5 business days and work to resolve the issue.</p>
        <h2>Third-Party Content</h2>
        <p>Some pages may include content from third parties (e.g., payment processors). We are not responsible for the accessibility of third-party content but encourage our partners to meet WCAG standards.</p>
        <h2>Continuous Improvement</h2>
        <p>We regularly audit our website for accessibility and update our code to address issues. See our <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-[var(--accent)] hover:underline">Privacy Policy</Link> for more information. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}. Contact: {siteConfig.email}, {siteConfig.phone}.</p>
      </div>
    </div>
  );
}
