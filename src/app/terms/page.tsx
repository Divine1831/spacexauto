import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "SPACEX Auto terms and conditions — marketplace use, pricing, financing estimates and purchases.",
};

const SECTIONS = [
  { t: "Marketplace", d: "SPACEX Auto (spacexauto.ng) is an independent automotive marketplace. Manufacturer names identify third-party products offered for sale; SPACEX does not manufacture these vehicles and is not affiliated with SpaceX, Inc. or any vehicle manufacturer." },
  { t: "Pricing & currency", d: "All customer-facing prices are in US Dollars (USD). Listings marked as sample prices are demonstrations pending confirmation. Original prices, discounts and price types (fixed, starting-from, request-a-quote) are stated per listing where applicable." },
  { t: "Availability", d: "Only admin-confirmed stock is offered as available. Catalogue models shown for browsing are not automatically in stock. Availability labels (In Stock, Reserved, Coming Soon, Sold) reflect the latest confirmed status." },
  { t: "Financing estimates", d: "Calculator figures and monthly estimates are illustrative only and do not constitute an offer of credit. Final terms depend on verification and an approved written agreement. SPACEX does not offer investment products or guaranteed returns." },
  { t: "Purchases & handover", d: "Sales complete under a written sales agreement covering price, condition, documentation (including customs duty where applicable) and handover. Inspection reports are shared before payment on request." },
  { t: "Acceptable use", d: "You agree not to misuse the platform, submit false information, or attempt to access restricted areas. We may suspend accounts that violate these terms." },
];

export default function TermsPage() {
  return (
    <>
      <PageHero kicker="LEGAL" title="TERMS & CONDITIONS." subtitle="The rules of the road for using the SPACEX Auto marketplace." objectPosition="center 40%" />
      <section className="mx-auto max-w-[900px] px-5 py-14 md:px-8 md:py-20">
        <div className="space-y-4">
          {SECTIONS.map((s, i) => (
            <Reveal key={s.t} className="border border-white/10 bg-[#0b0b0b] p-6 md:p-8">
              <p className="text-[10px] tracking-[0.35em] text-white/40">0{i + 1}</p>
              <h2 className="font-display mt-2 text-sm tracking-[0.15em] text-white">{s.t.toUpperCase()}</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{s.d}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-xs text-white/40">Last updated: {new Date().getFullYear()}. Contact <a href="mailto:godwinthankgod683@gmail.com" className="text-white/70 underline underline-offset-2 hover:text-white">godwinthankgod683@gmail.com</a> with questions.</p>
      </section>
    </>
  );
}
