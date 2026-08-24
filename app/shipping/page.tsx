import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Shipping Policy — Seedhouse & Co." };

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Shipping Policy</h1>
      <div className="prose-legal mt-8">
        <h2>1. Domestic Shipping (US Only)</h2>
        <p>{siteConfig.legal.companyName} ships exclusively within the United States. We do not offer international shipping at this time.</p>
        <h2>2. Processing Time</h2>
        <p>Orders are processed within 1-2 business days. Processing time does not include weekends or holidays. Orders placed after 12 PM EST on Friday will be processed the following Monday.</p>
        <h2>3. Shipping Methods &amp; Rates</h2>
        <p>We offer the following shipping methods: Standard ($${siteConfig.shipping.standardRate}, 3-7 business days), Expedited ($${siteConfig.shipping.expeditedRate}, 2-3 business days), Overnight ($${siteConfig.shipping.overnightRate}, 1 business day). Rates are calculated at checkout.</p>
        <h2>4. Free Shipping Threshold</h2>
        <p>Orders totaling $${siteConfig.shipping.freeThreshold} or more qualify for free standard shipping. Free shipping applies only to standard shipping within the contiguous United States.</p>
        <h2>5. PO Box Delivery</h2>
        <p>We ship to PO Boxes via USPS. Select standard shipping at checkout for PO Box delivery. Oversized items may not be eligible for PO Box delivery.</p>
        <h2>6. APO/FPO Addresses</h2>
        <p>We ship to military APO/FPO addresses via USPS Priority Mail. Delivery times may vary based on the destination. Please allow extra time for delivery to overseas military bases.</p>
        <h2>7. Hawaii &amp; Alaska Surcharges</h2>
        <p>Orders shipped to Hawaii or Alaska incur a surcharge of $10 for standard shipping and $20 for expedited shipping. Overnight shipping to HI/AK is not available.</p>
        <h2>8. Tracking</h2>
        <p>Once your order ships, you will receive a shipping confirmation email with a tracking number. You can track your package on the carrier&apos;s website.</p>
        <h2>9. Lost Packages</h2>
        <p>If your package is lost in transit, contact us at {siteConfig.email} within 30 days of the ship date. We will work with the carrier to locate the package or issue a replacement or refund.</p>
        <h2>10. Shipping Delays Disclaimer</h2>
        <p>We are not responsible for shipping delays caused by carriers, weather events, customs inspections, or other events beyond our control. Estimated delivery times are not guaranteed.</p>
        <h2>11. International Shipping</h2>
        <p>We do not offer international shipping. If you place an order with an international address, it will be cancelled and refunded. See our <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link> and <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link> for more information. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}. Contact: {siteConfig.email}, {siteConfig.phone}.</p>
      </div>
    </div>
  );
}
