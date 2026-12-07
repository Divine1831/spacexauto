import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const michroma = Michroma({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://spacexauto.ng"),
  title: {
    default: "SPACEX Auto — The Future of Mobility | Luxury Cars, EVs, Motorcycles & Trucks",
    template: "%s | SPACEX Auto",
  },
  description:
    "SPACEX Auto is a premium automotive marketplace: luxury cars, electric vehicles, motorcycles, trucks and cyber trucks. Transparent USD pricing, financing, and nationwide delivery. Drive beyond limits.",
  keywords: [
    "SPACEX Auto",
    "luxury cars Nigeria",
    "buy Tesla Nigeria",
    "electric cars Lagos",
    "motorcycles Nigeria",
    "trucks for sale",
    "cyber truck",
    "car financing Nigeria",
    "premium auto marketplace",
  ],
  authors: [{ name: "SPACEX Auto" }],
  creator: "SPACEX Auto",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://spacexauto.ng",
    siteName: "SPACEX Auto",
    title: "SPACEX Auto — The Future of Mobility",
    description:
      "Premium vehicles, advanced electric mobility, powerful trucks and motorcycles. Transparent USD pricing. Drive beyond limits.",
    images: [{ url: "https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200", width: 1200, height: 630, alt: "SPACEX — Rocket booster landing at sunset" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SPACEX Auto — The Future of Mobility",
    description: "Luxury cars · Electric vehicles · Motorcycles · Trucks. Drive beyond limits.",
    images: ["https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${michroma.variable}`}>
      <body className="bg-[#050505] text-white antialiased">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
