import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import FinancingCalculator from "@/components/FinancingCalculator";
import FinancingForm from "@/components/FinancingForm";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { OWNERSHIP_PLANS } from "@/lib/site";
import { BadgePercent, Wallet, CalendarRange, FileCheck2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Financing",
  description:
    "SPACEX Auto financing: interactive USD calculator, flexible deposits, 6–48 month terms. Estimates only — final terms depend on an approved agreement.",
};

export default function FinancingPage() {
  return (
    <>
      <PageHero
        kicker="FINANCING"
        title="OWN IT, YOUR WAY."
        subtitle="Explore deposits, repayment periods and estimated monthly payments in USD. Transparent terms, verified agreements — no hidden figures."
        objectPosition="center 45%"
      />

      <section className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Wallet, t: "10% – 50% deposit", d: "Flexible deposit bands matched to your budget." },
            { icon: CalendarRange, t: "6 – 48 months", d: "Repayment periods that fit your cash flow." },
            { icon: BadgePercent, t: "Transparent rates", d: "Rate schedule disclosed before you sign." },
            { icon: FileCheck2, t: "Verified agreements", d: "Written terms after approval. Nothing verbal." },
          ].map((f, i) => (
            <Reveal key={f.t} delay={(i % 4) as 0 | 1 | 2 | 3} className="border border-white/10 bg-[#0b0b0b]">
              <div className="p-6">
                <f.icon className="h-6 w-6 text-white/85" strokeWidth={1.5} />
                <h3 className="font-display mt-4 text-[12px] tracking-[0.14em] text-white">{f.t.toUpperCase()}</h3>
                <p className="mt-2 text-sm text-white/55">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <FinancingCalculator defaultPrice={75000} />
        </Reveal>
      </section>

      <section className="border-y border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
          <SectionHeading kicker="ACQUISITION OPTIONS" title="FIND YOUR PLAN" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {OWNERSHIP_PLANS.map((p, i) => (
              <Reveal key={p.key} delay={(i % 3) as 0 | 1 | 2} className="h-full">
                <div className="flex h-full flex-col border border-white/12 bg-[#0c0c0c] p-7">
                  <h3 className="font-display text-[13px] tracking-[0.15em] text-white">{p.title.toUpperCase()}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-white/60">{p.description}</p>
                  <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-xs">
                    <div className="flex gap-2"><dt className="w-24 shrink-0 tracking-[0.15em] text-white/40">ELIGIBILITY</dt><dd className="text-white/70">{p.eligibility}</dd></div>
                    <div className="flex gap-2"><dt className="w-24 shrink-0 tracking-[0.15em] text-white/40">TERMS</dt><dd className="text-white/70">{p.terms}</dd></div>
                    <div className="flex gap-2"><dt className="w-24 shrink-0 tracking-[0.15em] text-white/40">DEPOSIT</dt><dd className="text-white/70">{p.deposit}</dd></div>
                  </dl>
                </div>
              </Reveal>
            ))}
            <Reveal delay={2} className="h-full">
              <div className="flex h-full flex-col justify-between border border-white bg-white/[0.03] p-7">
                <div>
                  <h3 className="font-display text-[13px] tracking-[0.15em] text-white">NOT SURE WHICH FITS?</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">
                    Apply below and a financing advisor will recommend the most suitable structure for your budget and timeline.
                  </p>
                </div>
                <Link href="/ownership" className="btn-ghost-line mt-6 inline-flex items-center justify-center border border-white/50 px-6 py-3.5 text-[11px] font-bold tracking-[0.25em] text-white">
                  COMPARE PLANS
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1500px] gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.4em] text-white/50">APPLY</p>
          <h2 className="font-display mt-3 text-[clamp(1.5rem,3.5vw,2.4rem)] text-white">START YOUR APPLICATION.</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Tell us about the vehicle you want and your preferred structure. We respond
            fast — usually within minutes during showroom hours.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-white/65">
            {["Verified ID + proof of income or business registration", "Vehicle price, deposit and term agreed in writing", "No guaranteed-return or investment claims — ever"].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-white/70" /> {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={1} className="border border-white/12 bg-[#0c0c0c] p-6 md:p-8">
          <FinancingForm />
        </Reveal>
      </section>
    </>
  );
}
