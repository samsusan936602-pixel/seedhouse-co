import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Warranty Policy — Seedhouse & Co." };

export default function WarrantyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Warranty Policy</h1>
      <div className="prose-legal mt-8">
        <h2>1. Warranty Period</h2>
        <p>Garden tools are covered by a 1-year warranty from the date of purchase. Seeds are covered by a 30-day germination warranty — if seeds fail to germinate under proper growing conditions, contact us within 30 days for a replacement.</p>
        <h2>2. Coverage</h2>
        <p>This warranty covers manufacturing defects in materials and workmanship. It does not cover damage caused by misuse, improper care, normal wear, or accidental damage.</p>
        <h2>3. Non-Covered Items</h2>
        <p>The following are not covered: damage from improper use, modification or alteration, cosmetic scratches or dents, rust from improper storage, and consumable items such as soil, fertilizer, and seed starting mix.</p>
        <h2>4. Claim Process</h2>
        <p>To file a warranty claim, contact us at {siteConfig.email} with your order number, a description of the issue, and photos of the defect. We will review your claim and respond within 5 business days.</p>
        <h2>5. Remedy</h2>
        <p>If the warranty claim is approved, we will repair, replace, or refund the item at our discretion. Replacement items may be a different model if the original is no longer available.</p>
        <h2>6. Transferability</h2>
        <p>This warranty is non-transferable and applies only to the original purchaser. Proof of purchase is required for all warranty claims.</p>
        <h2>7. Extended Warranty</h2>
        <p>For select garden tools, a 90-day extended warranty may be available at the time of purchase. Check the product page for eligibility.</p>
        <h2>8. Limitations</h2>
        <p>This warranty is in addition to, not in lieu of, any rights you may have under applicable state laws. Some states do not allow limitations on warranties, so the above limitations may not apply to you.</p>
        <h2>9. Contact</h2>
        <p>Questions about warranties? Contact us at {siteConfig.email} or {siteConfig.phone}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}. See also: <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link>, <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link>.</p>
      </div>
    </div>
  );
}
