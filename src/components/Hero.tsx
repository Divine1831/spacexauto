"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowDown } from "lucide-react";
import { SITE } from "@/lib/site";

const SLIDES = [
  {
    kicker: "DRIVE BEYOND LIMITS.",
    titleA: "THE FUTURE",
    titleB: "OF MOBILITY.",
    sub: SITE.heroSubtitle,
    primary: { label: "EXPLORE VEHICLES", href: "/showroom" },
    secondary: { label: "VIEW OWNERSHIP PLANS", href: "/ownership" },
    pos: "center 42%",
  },
  {
    kicker: "ELECTRIC MOBILITY",
    titleA: "SILENT",
    titleB: "POWER.",
    sub: "Tesla, Taycan and next-generation electric vehicles — battery certified, with charging guidance and EV support included.",
    primary: { label: "EXPLORE ELECTRIC", href: "/electric" },
    secondary: { label: "EV PACKAGES", href: "/ownership" },
    pos: "center 68%",
  },
  {
    kicker: "MAKE YOUR NEXT MOVE.",
    titleA: "OWN IT,",
    titleB: "YOUR WAY.",
    sub: "Full ownership, flexible financing, lease-to-own and fleet packages — transparent USD terms, stated in writing.",
    primary: { label: "CALCULATE FINANCING", href: "/financing" },
    secondary: { label: "VIEW PLANS", href: "/ownership" },
    pos: "center 22%",
  },
];

const STRIP = [
  {
    label: "Luxury Cars",
    href: "/cars",
    img: "https://images.pexels.com/photos/33949124/pexels-photo-33949124.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  },
  {
    label: "Electric Vehicles",
    href: "/electric",
    img: "https://images.pexels.com/photos/39414340/pexels-photo-39414340.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  },
  {
    label: "Motorcycles",
    href: "/motorcycles",
    img: "https://images.pexels.com/photos/34140761/pexels-photo-34140761.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  },
  {
    label: "Trucks & Utility",
    href: "/trucks",
    img: "https://images.pexels.com/photos/35706764/pexels-photo-35706764.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setActive((a) => (a + 1) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 7000);
    return () => clearInterval(t);
  }, [next, paused]);

  const slide = SLIDES[active];

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured"
    >
      {/* Backgrounds — crossfading crops of the hero visual */}
      {SLIDES.map((s, i) => (
        <div
          key={s.titleB}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ${i === active ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== active}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-rocket.jpg"
            alt=""
            className={`h-full w-full object-cover ${i === active ? "hero-kenburns" : ""}`}
            style={{ objectPosition: s.pos }}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/40" />

      <div className="relative mx-auto max-w-[1560px] px-5 pb-10 pt-36 md:px-8 md:pt-44">
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-3xl">
            <p key={`k-${active}`} className="animate-fade-in flex items-center gap-4 text-[11px] font-semibold tracking-[0.45em] text-white/85">
              <span className="inline-block h-[2px] w-10 bg-sky-300/90" />
              {slide.kicker}
              <span className="hidden h-px w-24 bg-white/40 sm:inline-block" />
            </p>
            <h1 key={`h-${active}`} className="animate-fade-in mt-6 text-[clamp(2.4rem,7vw,5.2rem)] font-bold leading-[1.04] tracking-tight">
              <span className="block text-white">{slide.titleA}</span>
              <span className="block bg-gradient-to-b from-white via-[#d7dce2] to-[#8f98a3] bg-clip-text text-transparent">
                {slide.titleB}
              </span>
            </h1>
            <p key={`s-${active}`} className="animate-fade-in mt-5 max-w-xl text-[15px] leading-relaxed text-white/80 md:text-[17px]">
              {slide.sub}
            </p>
            <div key={`b-${active}`} className="animate-fade-in mt-8 flex flex-wrap gap-4">
              <Link
                href={slide.primary.href}
                className="group inline-flex items-center gap-3 rounded-[10px] bg-white px-7 py-3.5 text-[12px] font-bold tracking-[0.18em] text-black transition hover:bg-white/85"
              >
                {slide.primary.label}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href={slide.secondary.href}
                className="inline-flex items-center gap-3 rounded-[10px] border border-white/60 px-7 py-3.5 text-[12px] font-bold tracking-[0.18em] text-white transition hover:border-white hover:bg-white/10"
              >
                {slide.secondary.label}
              </Link>
            </div>
          </div>

          {/* Slide numbers */}
          <div className="mt-4 hidden flex-col items-end gap-0 md:flex" role="tablist" aria-label="Hero slides">
            {SLIDES.map((s, i) => (
              <button
                key={s.titleB}
                role="tab"
                aria-selected={i === active}
                aria-label={`Slide ${i + 1}: ${s.titleA} ${s.titleB}`}
                onClick={() => setActive(i)}
                className="group flex items-center gap-3 py-1.5"
              >
                <span className={`text-[13px] font-semibold tracking-[0.2em] transition ${i === active ? "text-white" : "text-white/35 group-hover:text-white/70"}`}>
                  0{i + 1}
                </span>
                <span className={`block h-[2px] transition-all duration-500 ${i === active ? "w-10 bg-white" : "w-5 bg-white/25 group-hover:bg-white/50"}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Mobile slide dots */}
        <div className="mt-8 flex gap-2 md:hidden">
          {SLIDES.map((s, i) => (
            <button
              key={s.titleB}
              onClick={() => setActive(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1 rounded-full transition-all ${i === active ? "w-8 bg-white" : "w-4 bg-white/30"}`}
            />
          ))}
        </div>

        {/* Scroll indicator */}
        <div className="mt-10 flex justify-center md:mt-4">
          <a href="#featured" className="group flex items-center gap-3 text-[10px] font-semibold tracking-[0.35em] text-white/70 transition hover:text-white">
            <span className="flex h-9 w-6 items-center justify-center rounded-full border border-white/40 transition group-hover:border-white">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
            SCROLL DOWN
          </a>
        </div>

        {/* Category strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {STRIP.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              className="card-lift group relative block h-36 overflow-hidden rounded-2xl border border-white/10 md:h-44"
            >
              <Image src={c.img} alt={c.label} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-[1.3s] ease-out group-hover:scale-110" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="absolute bottom-3.5 left-4 text-[13px] font-semibold tracking-wide text-white md:bottom-4 md:left-5 md:text-[15px]">
                {c.label}
              </span>
              <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/50 text-white transition group-hover:bg-white group-hover:text-black md:bottom-3.5 md:right-4 md:h-10 md:w-10">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
