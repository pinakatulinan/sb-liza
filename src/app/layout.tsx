import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/layout/Providers";
import { VoiceDock } from "@/components/voice/VoiceDock";
import { shop } from "@/lib/config";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${shop.name} · Santé Barley Products`, template: `%s · ${shop.name}` },
  description:
    "Order genuine Santé Barley, coffee and essentials from a trusted independent reseller. Tap any product to hear what it's about.",
};

export const viewport: Viewport = { themeColor: "#e6f3d8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="bg-cream-50 font-sans text-forest-950 antialiased">
        <Providers>
          <Navbar />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <VoiceDock />
        </Providers>
      </body>
    </html>
  );
}
