import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata = { title: "Prop 65 Warning — Seedhouse & Co." };

export default function Prop65Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-[var(--font-display)] text-4xl font-semibold text-[var(--forest)]">Proposition 65 Warning</h1>
      <div className="prose-legal mt-8">
        <h2>What is Proposition 65?</h2>
        <p>California&apos;s Proposition 65 requires businesses to provide warnings about exposures to chemicals that cause cancer, birth defects, or other reproductive harm. The list of chemicals is maintained by the California Office of Environmental Health Hazard Assessment (OEHHA).</p>
        <h2>Chemicals of Concern</h2>
        <p>Some garden products may contain or expose you to chemicals on the Prop 65 list, including lead and cadmium. These chemicals may be present in soil amendments, fertilizers, or treated seeds.</p>
        <h2>Garden Product Warning</h2>
        <p><strong>WARNING:</strong> Some products sold by {siteConfig.legal.companyName} may contain chemicals known to the State of California to cause cancer or birth defects or other reproductive harm. Wash hands after handling garden products. For more information, visit <a href="https://www.p65warnings.ca.gov" className="text-[var(--accent)] hover:underline" target="_blank" rel="noopener noreferrer">www.P65Warnings.ca.gov</a>.</p>
        <h2>Treated Seeds Notice</h2>
        <p>Some seeds may be treated with fungicides or other chemicals. Treated seeds are labeled as such on the product page. Do not use treated seeds for food, feed, or oil purposes. Wear gloves when handling treated seeds.</p>
        <h2>Fertilizer and Soil Warning</h2>
        <p>Fertilizers, soil amendments, and compost products may contain naturally occurring minerals and metals, including lead, cadmium, and arsenic. These are naturally present in soil and organic materials. Handle with gloves and wash hands after use.</p>
        <h2>OEHHA Reference</h2>
        <p>The full list of Proposition 65 chemicals is available at the OEHHA website: <a href="https://oehha.ca.gov/proposition-65/proposition-65-list" className="text-[var(--accent)] hover:underline" target="_blank" rel="noopener noreferrer">oehha.ca.gov/proposition-65</a>.</p>
        <h2>Your Rights</h2>
        <p>California residents have the right to be informed about exposures to listed chemicals. For more information about your rights, see our <Link href="/privacy" className="text-[var(--accent)] hover:underline">Privacy Policy</Link> and <Link href="/terms" className="text-[var(--accent)] hover:underline">Terms of Service</Link>.</p>
        <h2>Contact</h2>
        <p>Questions about Prop 65? Contact us at {siteConfig.email} or {siteConfig.phone}. Mailing address: {siteConfig.address.street}, {siteConfig.address.city}, {siteConfig.address.state} {siteConfig.address.zip}.</p>
      </div>
    </div>
  );
}
