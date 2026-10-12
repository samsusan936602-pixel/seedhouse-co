import type { Metadata } from "next";
import { headers } from 'next/headers';
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  // A unique CSP nonce requires request-time rendering; payment pages must not be prerendered.
  await headers();
  return children;
}
