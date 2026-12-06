"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarDays, Orbit } from "lucide-react";
import { useShowroom } from "@/context/ShowroomContext";

export function HeroSection() {
  const { openViewingModal } = useShowroom();

  return (
    <section className="spacex-hero relative isolate flex min-h-[calc(100svh-76px)] items-end overflow-hidden bg-black text-white">
      <div className="absolute inset-0 -z-20 bg-[url('/images/spacex-rocket-landing.webp')] bg-cover bg-[center_43%]" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.84)_0%,rgba(0,0,0,.42)_52%,rgba(0,0,0,.12)_100%),linear-gradient(0deg,rgba(0,0,0,.78)_0%,transparent_65%)]" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1440px] px-6 pb-16 pt-28 sm:px-10 sm:pb-20 lg:px-16 lg:pb-24">
        <div className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.34em] text-white/70 sm:text-xs">
          <span className="h-px w-10 bg-white/70" />
          SPACEX AUTOMOTIVE · NEXT-GENERATION MOBILITY
        </div>
        <h1 className="max-w-5xl text-[clamp(3.4rem,10vw,9rem)] font-semibold uppercase leading-[.86] tracking-[-.075em]">
          Drive beyond<br /><span className="text-white/65">limits.</span>
        </h1>
        <p className="mt-8 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
          Explore exceptional cars, electric trucks, motorcycles and next-generation mobility — curated for people moving forward.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/showroom" className="group inline-flex items-center gap-3 bg-white px-6 py-4 text-xs font-bold uppercase tracking-[.16em] text-black transition hover:bg-white/85">
            Explore vehicles <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <button type="button" onClick={() => openViewingModal(null)} className="inline-flex items-center gap-3 border border-white/45 bg-black/20 px-6 py-4 text-xs font-bold uppercase tracking-[.16em] text-white backdrop-blur-sm transition hover:bg-white/10">
            <CalendarDays className="h-4 w-4" /> Request a viewing
          </button>
        </div>
        <div className="mt-16 flex items-center justify-between border-t border-white/20 pt-5 text-[9px] uppercase tracking-[.28em] text-white/55 sm:text-[10px]">
          <span className="inline-flex items-center gap-2"><Orbit className="h-3.5 w-3.5" /> Engineered for the journey</span>
          <a href="#mobility" className="inline-flex items-center gap-2 hover:text-white">Scroll to explore <ArrowDown className="h-3.5 w-3.5" /></a>
        </div>
      </div>
    </section>
  );
}
