import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, KeyRound, Landmark, RefreshCcw, Building2, Zap } from "lucide-react";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { OWNERSHIP_PLANS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ownership Plans",
  description:
    "SPACEX Auto ownership plans: full ownership, flexible financing, lease-to-own, business & fleet packages, and electric mobility packages.",
};

const ICONS = [KeyRound, Landmark, RefreshCcw, Building2, Zap];

export default function OwnershipPage() {
  return (
    <>
      <PageHero
        kicker="OWNERSHIP PLANS"
        title="MAKE YOUR NEXT MOVE."
        subtitle="Five transparent acquisition paths — from outright purchase to fleet programmes — all priced in USD with terms stated in writing."
        objectPosition="center 65%"
      />

      <section className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-20">
        <div className="space-y-4">
          {OWNERSHIP_PLANS.map((p, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Reveal key={p.key}>
                <article className="grid gap-6 border border-white/12 bg-[#0b0b0b] p-6 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10 md:p-10">
                  <div className="flex items-center gap-5 md:w-72">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-white/15">
                      <Icon className="h-6 w-6 text-white" strokeWidth={1.5} />
                    </span>
                    <div>
                      <p className="text-[10px] tracking-[0.35em] text-white/45">PLAN 0{i + 1}</p>
                      <h2 className="font-display mt-1.5 text-base tracking-[0.1em] text-white">{p.title.toUpperCase()}</h2>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed text-white/70 md:text-[15px]">{p.description}</p>
                    <dl className="mt-4 grid gap-x-8 gap-y-2 text-xs sm:grid-cols-3">
                      <div><dt className="tracking-[0.2em] text-white/40">ELIGIBILITY</dt><dd className="mt-1 text-white/75">{p.eligibility}</dd></div>
                      <div><dt className="tracking-[0.2em] text-white/40">TERMS</dt><dd className="mt-1 text-white/75">{p.terms}</dd></div>
                      <div><dt className="tracking-[0.2em] text-white/40">DEPOSIT</dt><dd className="mt-1 text-white/75">{p.deposit}{p.monthly ? ` · ${p.monthly}` : ""}</dd></div>
                    </dl>
                  </div>
                  <div className="flex flex-col gap-3 md:w-52">
                    <Link href="/financing" className="inline-flex items-center justify-center gap-2 bg-white px-6 py-3.5 text-[11px] font-bold tracking-[0.22em] text-black transition hover:bg-white/85">
                      APPLY <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link href="/contact" className="btn-ghost-line inline-flex items-center justify-center border border-white/40 px-6 py-3.5 text-[11px] font-bold tracking-[0.22em] text-white">
                      ASK ADVISOR
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-20">
          <SectionHeading kicker="TRANSPARENCY" title="THE FINE PRINT, UP FRONT" />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { t: "Estimates, not offers", d: "Calculator figures and monthly estimates are clearly labelled. Final terms — rate, fees, deposit, eligibility — depend on verification and an approved written agreement." },
              { t: "No investment products", d: "We do not advertise guaranteed profits, fixed returns, passive income or risk-free schemes. Vehicles and financing are never presented as investments." },
              { t: "Written terms always", d: "Every plan is confirmed in a written agreement before payment. If it is not in writing, it is not our term." },
            ].map((c) => (
              <Reveal key={c.t} className="border border-white/10 bg-[#0c0c0c] p-7">
                <h3 className="font-display text-[12px] tracking-[0.15em] text-white">{c.t.toUpperCase()}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{c.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
