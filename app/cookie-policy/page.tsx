import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Cookie Policy — Seedhouse & Co." };

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Cookie Policy</h1>
      <div className="prose-legal mt-8">
        <h2>1. What Are Cookies</h2>
        <p>Cookies are small text files stored on your device when you visit a website. They allow the website to remember your actions and preferences over time.</p>
        <h2>2. Necessary Cookies</h2>
        <p>We use necessary cookies to maintain your shopping cart, save your session, and ensure the website functions properly. These cookies cannot be disabled, as the website would not work without them.</p>
        <h2>3. Analytics Cookies</h2>
        <p>We do not currently use analytics cookies. If we add analytics in the future, we will update this policy and provide an opt-out mechanism.</p>
        <h2>4. Functional Cookies</h2>
        <p>We use a functional cookie to remember your cookie consent preference. This cookie is set when you dismiss the cookie banner and does not track your activity.</p>
        <h2>5. Third-Party Cookies</h2>
        <p>We do not use third-party cookies at this time. Payment processors and shipping carriers may set their own cookies when you interact with their services, but those are governed by their respective privacy policies.</p>
        <h2>6. Managing Cookies</h2>
        <p>You can manage or delete cookies through your browser settings. Most browsers allow you to refuse cookies or alert you when cookies are being sent. Disabling necessary cookies may affect website functionality.</p>
        <h2>7. Cookie Changes</h2>
        <p>If we change our cookie practices, we will update this policy and notify users via a prominent notice on the website. The &ldquo;last updated&rdquo; date below will reflect the most recent change.</p>
        <h2>8. CCPA Notice</h2>
        <p>Under CCPA, cookies may constitute a &ldquo;sale&rdquo; of personal information if they share data with third parties for targeted advertising. We do not use cookies for this purpose. See our <Link href="/privacy" className="text-[var(--accent)] hover:underline">Privacy Policy</Link> for more information about your CCPA rights.</p>
        <p>Last updated: January 1, 2026. Contact: {siteConfig.email}, {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}.</p>
      </div>
    </div>
  );
}
