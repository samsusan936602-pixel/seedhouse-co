import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Terms of Service — ERIC MAVORA INC" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Terms of Service</h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">Effective: September 23, 2026</p>
      <div className="prose-legal mt-8">
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing or using the ERIC MAVORA INC website at {siteConfig.url}, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the website.</p>
        <h2>2. Modifications to Terms</h2>
        <p>We reserve the right to modify these Terms at any time. Changes are effective immediately upon posting. Continued use of the website constitutes acceptance of the revised Terms.</p>
        <h2>3. Account Registration</h2>
        <p>You may create an optional profile stored only in your current browser. Profiles do not sync across devices and have no email password recovery. You are responsible for maintaining the confidentiality of your account credentials. You must be at least 13 years old to create an account.</p>
        <h2>4. Product Information</h2>
        <p>We strive to provide accurate product descriptions, specifications, and images. However, we do not warrant that product information is error-free. Germination rates and days to maturity are based on supplier data and may vary depending on growing conditions.</p>
        <h2>5. Pricing</h2>
        <p>All prices are listed in US dollars. We reserve the right to change prices without notice. In the event of a pricing error, we may cancel your order and issue a full refund.</p>
        <h2>6. Orders</h2>
        <p>Orders are subject to acceptance and availability. We may refuse or cancel any order at our discretion. If your order is cancelled, you will receive a full refund.</p>
        <h2>7. Payment</h2>
        <p>Credit card payments are available through our secure payment form. Orders are confirmed only after server verification of the transaction. All prices are in USD; checkout tax is $0.00. Shipping follows the rates shown at checkout.</p>
        <h2>8. Shipping</h2>
        <p>We ship within the United States only. For detailed shipping information, please review our <Link href="/shipping" className="text-[var(--accent)] hover:underline">Shipping Policy</Link>.</p>
        <h2>9. Returns</h2>
        <p>We offer a {siteConfig.returnsWindowDays}-day return window for eligible items. For full details, see our <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link> and <Link href="/refund" className="text-[var(--accent)] hover:underline">Refund Policy</Link>.</p>
        <h2>10. Intellectual Property</h2>
        <p>All content on this website, including text, graphics, logos, and product images, is the property of {siteConfig.legal.companyName} or its suppliers. You may not reproduce, distribute, or create derivative works without written permission.</p>
        <h2>11. User-Generated Content</h2>
        <p>If we enable reviews or comments in the future, you grant us a non-exclusive, royalty-free license to use, reproduce, and display any content you submit. You are responsible for the accuracy and legality of your submissions.</p>
        <h2>12. Prohibited Conduct</h2>
        <p>You agree not to: (a) use the website for any unlawful purpose; (b) attempt to gain unauthorized access to any part of the website; (c) use automated tools to disrupt the service; (d) interfere with the proper functioning of the website.</p>
        <h2>13. Third-Party Links</h2>
        <p>The website may contain links to third-party websites. We are not responsible for the content or practices of those websites. Accessing third-party links is at your own risk.</p>
        <h2>14. Disclaimer of Warranties</h2>
        <p>The website and products are provided &ldquo;as is&rdquo; without warranties of any kind, express or implied. We do not guarantee that seeds will germinate, as results depend on growing conditions, climate, and care.</p>
        <h2>15. Limitation of Liability</h2>
        <p>To the maximum extent permitted by law, {siteConfig.legal.companyName} shall not be liable for any indirect, incidental, consequential, or punitive damages arising from your use of the website or products. Total liability shall not exceed the amount you paid for the product(s) in question.</p>
        <h2>16. Indemnification</h2>
        <p>You agree to indemnify and hold harmless {siteConfig.legal.companyName} and its affiliates from any claims, damages, or expenses arising from your use of the website or violation of these Terms.</p>
        <h2>17. Arbitration Agreement</h2>
        <p>Any dispute arising from these Terms or your use of the website shall be resolved through binding arbitration administered by JAMS in accordance with its Streamlined Arbitration Rules, and governed by the Federal Arbitration Act (FAA), 9 U.S.C. §§ 1-16. The arbitration shall take place in {siteConfig.legal.governingLaw}. Judgment on the award may be entered in any court having jurisdiction.</p>
        <h2>18. Class Action Waiver</h2>
        <p>You and {siteConfig.legal.companyName} agree that each party may bring claims against the other only on an individual basis and not as a plaintiff or class member in any purported class, consolidated, or representative action.</p>
        <h2>19. Governing Law</h2>
        <p>These Terms are governed by the laws of {siteConfig.legal.governingLaw}, without regard to conflict of law principles.</p>
        <h2>20. Dispute Resolution</h2>
        <p>Before filing for arbitration, both parties agree to attempt to resolve the dispute through good-faith negotiation for 30 days. If the dispute remains unresolved, either party may initiate arbitration proceedings.</p>
        <h2>21. Force Majeure</h2>
        <p>{siteConfig.legal.companyName} shall not be liable for any failure or delay in performance caused by events beyond its reasonable control, including natural disasters, pandemics, supply chain disruptions, or government actions.</p>
        <h2>22. Severability</h2>
        <p>If any provision of these Terms is held to be unenforceable, the remaining provisions shall continue in full force and effect.</p>
        <h2>23. Waiver</h2>
        <p>The failure of {siteConfig.legal.companyName} to enforce any right or provision in these Terms shall not constitute a waiver of that right or provision.</p>
        <h2>24. Entire Agreement</h2>
        <p>These Terms, together with our Privacy Policy, Shipping Policy, Returns Policy, and Refund Policy, constitute the entire agreement between you and {siteConfig.legal.companyName}.</p>
        <h2>25. Survival</h2>
        <p>Provisions relating to arbitration, limitation of liability, intellectual property, and indemnification shall survive termination of these Terms.</p>
        <h2>26. Assignment</h2>
        <p>You may not assign or transfer these Terms or your account without our written consent. We may assign these Terms without restriction.</p>
        <h2>27. Notices</h2>
        <p>Notices to {siteConfig.legal.companyName} should be sent to {siteConfig.email} or {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}.</p>
        <h2>28. Accessibility</h2>
        <p>We are committed to making our website accessible to all users. See our <Link href="/accessibility" className="text-[var(--accent)] hover:underline">Accessibility Statement</Link> for details.</p>
        <h2>29. Privacy</h2>
        <p>Your use of personal information is governed by our <Link href="/privacy" className="text-[var(--accent)] hover:underline">Privacy Policy</Link> and <Link href="/cookie-policy" className="text-[var(--accent)] hover:underline">Cookie Policy</Link>.</p>
        <h2>30. Contact</h2>
        <p>Questions about these Terms? Contact us at {siteConfig.email}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}.</p>
      </div>
    </div>
  );
}
