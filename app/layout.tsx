import type { Metadata } from "next";
import { Spectral, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { ToastProvider } from "@/components/ui/Toast";

const displayFont = Spectral({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
const bodyFont = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://ericmavora.com"),
  title: "ERIC MAVORA INC — Garden Seeds & Starter Kits",
  description: "Non-GMO seeds, starter kits, and garden supplies for home growers. Vegetable seeds, herb seeds, flower seeds, tools, and grow supplies.",
  openGraph: { title: "ERIC MAVORA INC — Garden Seeds & Starter Kits", description: "Non-GMO seeds, starter kits, and garden supplies for home growers.", type: "website", locale: "en_US" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--text)]">
        <ToastProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <CookieBanner />
          <div className="noise-overlay" />
        </ToastProvider>
      </body>
    </html>
  );
}
