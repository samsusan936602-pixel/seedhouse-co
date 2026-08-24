import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Privacy Policy — Seedhouse & Co." };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Privacy Policy</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Effective: January 1, 2026</p>
      <div className="prose-legal mt-8">
        <h2>1. Information We Collect</h2>
        <p>We collect information you provide directly: name, email address, phone number, shipping address, and order details. We also collect technical data automatically, such as IP address, browser type, and pages visited.</p>
        <h2>2. How We Use Information</h2>
        <p>We use your information to process orders, communicate about your account, provide customer support, and improve our website. We do not sell your personal information.</p>
        <h2>3. Cookies</h2>
        <p>We use only necessary cookies to maintain your cart and browsing session. No tracking or analytics cookies are used at this time. See our <Link href="/cookie-policy" className="text-[var(--accent)] hover:underline">Cookie Policy</Link> for details.</p>
        <h2>4. Information Sharing</h2>
        <p>We do not sell or rent your personal information. We may share information with third-party service providers who help us operate the website (e.g., payment processors, shipping carriers) under appropriate data protection agreements.</p>
        <h2>5. Third-Party Processors</h2>
        <p>We use third-party services for website hosting, payment processing, and shipping. Each processor is bound by contractual obligations to protect your data and use it only for the purposes we specify.</p>
        <h2>6. Payment Card Security (PCI DSS)</h2>
        <p>This is a demo store and no payment card information is collected or processed. In a production environment, payment would be handled by a PCI DSS-compliant payment processor.</p>
        <h2>7. Data Retention</h2>
        <p>We retain account information for as long as your account is active. Order information is retained for 7 years for tax and accounting purposes. You may request deletion of your account data at any time.</p>
        <h2>8. Data Security</h2>
        <p>We implement reasonable technical and organizational measures to protect your data, including encryption in transit (TLS) and access controls. However, no method of transmission or storage is 100% secure.</p>
        <h2>9. Data Breach Response</h2>
        <p>In the event of a data breach affecting your personal information, we will notify affected users within 72 hours of discovery, in accordance with applicable laws. Notifications will include the nature of the breach and steps you can take to protect yourself.</p>
        <h2 id="ccpa">10. Your Rights Under CCPA and CPRA</h2>
        <p>California residents have the right to: (a) know what personal information is collected; (b) request deletion of personal information; (c) request correction of inaccurate information; (d) opt out of the sale or sharing of personal information; (e) limit use of sensitive personal information. To exercise these rights, contact us at {siteConfig.email}.</p>
        <h2>11. Do Not Track Signals</h2>
        <p>We respect Do Not Track (DNT) browser signals. Since we do not use tracking or analytics cookies, DNT does not change our current practices. If we add analytics in the future, we will honor DNT signals.</p>
        <h2>12. Sale of Personal Information Definition</h2>
        <p>Under CCPA, &ldquo;sale&rdquo; is broadly defined. We do not sell personal information as defined by CCPA. The &ldquo;Do Not Sell My Info&rdquo; link in the footer is provided as a transparency measure. You can exercise your rights at any time by contacting us.</p>
        <h2>13. Children&apos;s Privacy (COPPA)</h2>
        <p>Our website is not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, contact us and we will delete it.</p>
        <h2>14. Email Marketing (CAN-SPAM)</h2>
        <p>If you subscribe to our newsletter, you will receive marketing emails. Each email includes an unsubscribe link. We honor unsubscribe requests within 10 business days, in compliance with the CAN-SPAM Act. Our physical mailing address is included in every marketing email.</p>
        <h2>15. Analytics</h2>
        <p>We do not currently use analytics tools. If we add analytics in the future, we will update this policy and provide appropriate opt-out mechanisms.</p>
        <h2>16. International Users</h2>
        <p>We ship only within the United States and do not intentionally target users outside the US. If you access the website from outside the US, your information is still subject to US privacy laws.</p>
        <h2>17. Changes to This Policy</h2>
        <p>We may update this Privacy Policy at any time. Changes are effective upon posting. We will notify users of material changes via email or a prominent notice on the website.</p>
        <h2>18. Do Not Sell My Personal Information</h2>
        <p>Under CCPA, you have the right to opt out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of your personal information. We do not sell your personal information. To exercise any of your privacy rights, contact us at {siteConfig.email} or click &ldquo;Do Not Sell My Info&rdquo; in the footer of this page.</p>
        <h2>19. Contact Information</h2>
        <p>Questions about this Privacy Policy? Contact us at {siteConfig.email} or {siteConfig.phone}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}.</p>
        <h2>20. Effective Date</h2>
        <p>This Privacy Policy is effective as of January 1, 2026. Last reviewed: January 1, 2026.</p>
        <p>See also: <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link>, <Link href="/cookie-policy" className="text-[var(--accent)] hover:underline">Cookie Policy</Link>, <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link>.</p>
      </div>
    </div>
  );
}
