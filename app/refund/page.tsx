import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Refund Policy — Seedhouse & Co." };

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Refund Policy</h1>
      <div className="prose-legal mt-8">
        <h2>1. Refund Eligibility</h2>
        <p>Refunds are issued for returned items that meet the criteria in our <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link>. Items must be returned within {siteConfig.returnsWindowDays} days of delivery and in eligible condition.</p>
        <h2>2. Refund Method</h2>
        <p>Refunds are issued to the original payment method. If you paid by credit card, the refund will appear on the same card. Processing times vary by bank.</p>
        <h2>3. Processing Time</h2>
        <p>Refunds are processed within 5-10 business days after we receive and inspect the returned item. Your bank may take an additional 3-5 business days to post the refund.</p>
        <h2>4. Partial Refunds</h2>
        <p>Partial refunds may be issued for items returned with minor wear, missing accessories, or damaged packaging. We will communicate the refund amount before processing.</p>
        <h2>5. Exchange Price Differences</h2>
        <p>If the replacement item costs less than the original, we will refund the difference. If the replacement costs more, you will be charged the difference.</p>
        <h2>6. Cancelled Orders</h2>
        <p>Orders cancelled before shipping receive a full refund. Orders cancelled after shipping must follow the return process. Shipping charges are non-refundable for cancelled orders that have already shipped.</p>
        <h2>7. Non-Refundable Items</h2>
        <p>Non-refundable items include: opened seed packets, items returned outside the {siteConfig.returnsWindowDays}-day window, items damaged by misuse, and gift cards.</p>
        <h2>8. Restocking Fees</h2>
        <p>A 15% restocking fee may apply to high-value items ($500+) and bulk orders. The restocking fee is deducted from your refund.</p>
        <h2>9. Refund Status</h2>
        <p>To check refund status, contact us at {siteConfig.email} with your order number. Include the RMA number provided during the return process.</p>
        <h2>10. Contact</h2>
        <p>Questions about refunds? Contact us at {siteConfig.email} or {siteConfig.phone}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}. See also: <Link href="/returns" className="text-[var(--accent)] hover:underline">Returns Policy</Link>, <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link>.</p>
      </div>
    </div>
  );
}
