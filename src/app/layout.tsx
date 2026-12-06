import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ShowroomProvider } from "@/context/ShowroomContext";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ViewingModal } from "@/components/ViewingModal";
import { CarFinderModal } from "@/components/CarFinderModal";
import { SearchModal } from "@/components/SearchModal";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "SPACEX | Drive Beyond Limits",
  description:
    "Explore premium cars, electric vehicles, motorcycles and trucks with SPACEX. Discover the next generation of mobility.",
  keywords: [
    "SPACEX",
    "Luxury cars Nigeria",
    "Buy Mercedes Lagos",
    "Lexus RX 350 Nigeria",
    "Range Rover Lagos",
    "Car dealership Victoria Island",
    "Foreign used cars Lagos"
  ],
  openGraph: {
    title: "SPACEX — Drive Beyond Limits",
    description:
      "Premium cars, electric vehicles, motorcycles and trucks. Drive beyond limits with SPACEX.",
    url: "https://spacexauto.ng",
    siteName: "SPACEX",
    locale: "en_NG",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-black text-white antialiased selection:bg-[#111111] selection:text-white">
        <ShowroomProvider>
          <AnnouncementBar />
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <ViewingModal />
          <CarFinderModal />
          <SearchModal />
          <FloatingWhatsApp />
        </ShowroomProvider>
      </body>
    </html>
  );
}
