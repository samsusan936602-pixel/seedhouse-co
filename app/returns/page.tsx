import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Returns Policy — Seedhouse & Co." };

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Returns Policy</h1>
      <div className="prose-legal mt-8">
        <h2>1. Return Window</h2>
        <p>You may return eligible items within {siteConfig.returnsWindowDays} days of delivery — a 7-day return window. The return window starts from the date your order is marked as delivered by the carrier.</p>
        <h2>2. Eligible Items</h2>
        <p>To be eligible for return, items must be unused, in original packaging, and in the same condition as received. Garden tools must be in unused condition. Starter kits must be unopened.</p>
        <h2>3. Non-Returnable Items</h2>
        <p>The following items are non-returnable: opened seed packets, seed tapes, seed mats, growing media that has been opened, and items marked as final sale. For biosecurity reasons, we cannot accept returns of opened seed products.</p>
        <h2>4. Return Process</h2>
        <p>To initiate a return, contact us at {siteConfig.email} with your order number and the item(s) you wish to return. We will provide a Return Merchandise Authorization (RMA) number and return instructions.</p>
        <h2>5. Return Shipping Labels</h2>
        <p>Customers are responsible for return shipping costs unless the item is defective or we shipped the wrong product. We will provide a prepaid return label for defective items or shipping errors.</p>
        <h2>6. Exchanges</h2>
        <p>To exchange an item, follow the return process and place a new order for the desired item. Exchanges are subject to product availability.</p>
        <h2>7. High-Value Items ($500+)</h2>
        <p>Items valued at $500 or more require shipping insurance for the return. Contact us before shipping high-value returns so we can arrange insured shipping.</p>
        <h2>8. Damaged or Defective Items</h2>
        <p>If your item arrives damaged or defective, contact us within 48 hours of delivery at {siteConfig.email}. Include photos of the damage and your order number. We will arrange a replacement or refund.</p>
        <h2>9. Refund Processing</h2>
        <p>Once we receive and inspect your return, a refund will be issued to the original payment method within 5-10 business days. See our <Link href="/refund" className="text-[var(--accent)] hover:underline">Refund Policy</Link> for details.</p>
        <h2>10. Contact Information</h2>
        <p>Questions about returns? Contact us at {siteConfig.email} or {siteConfig.phone}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}. See also: <Link href="/shipping" className="text-[var(--accent)] hover:underline">Shipping Policy</Link>, <Link href="/warranty" className="text-[var(--accent)] hover:underline">Warranty Policy</Link>.</p>
      </div>
    </div>
  );
}
