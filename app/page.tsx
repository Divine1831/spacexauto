import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ShieldCheck, FileCheck2, Truck, BadgeDollarSign, Zap, TrendingUp, Handshake, Gem, Search, ClipboardCheck, KeyRound, Flame, Crown } from "lucide-react";
import Hero from "@/components/Hero";
import VehicleCard from "@/components/VehicleCard";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import NewsletterForm from "@/components/NewsletterForm";
import { getFeatured, getNewArrivals, getStockCount, getPopular, getPremium } from "@/lib/server-vehicles";
import { OWNERSHIP_PLANS } from "@/lib/site";

export const dynamic = "force-dynamic";

const MARQUEE_BRANDS = ["MERCEDES-BENZ", "BMW", "PORSCHE", "AUDI", "LEXUS", "RANGE ROVER", "ROLLS-ROYCE", "TESLA", "FERRARI", "LAMBORGHINI", "DUCATI", "FORD", "TOYOTA"];

const PLAN_ICONS = [ShieldCheck, TrendingUp, Handshake, Gem];

const CATEGORY_GRID = [
  { label: "Luxury Cars", href: "/cars", img: "https://images.pexels.com/photos/33949124/pexels-photo-33949124.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "SUVs", href: "/suvs", img: "https://images.pexels.com/photos/5608576/pexels-photo-5608576.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Sports Cars", href: "/sports-cars", img: "https://images.pexels.com/photos/39810361/pexels-photo-39810361.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Supercars", href: "/supercars", img: "https://images.pexels.com/photos/17855881/pexels-photo-17855881.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Electric Vehicles", href: "/electric", img: "https://images.pexels.com/photos/39414340/pexels-photo-39414340.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Motorcycles", href: "/motorcycles", img: "https://images.pexels.com/photos/34140761/pexels-photo-34140761.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Pickup Trucks", href: "/pickups", img: "https://images.pexels.com/photos/35706764/pexels-photo-35706764.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Commercial Trucks", href: "/heavy-trucks", img: "https://images.pexels.com/photos/40650628/pexels-photo-40650628.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Vans", href: "/vans", img: "https://images.pexels.com/photos/4620555/pexels-photo-4620555.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
  { label: "Classic Cars", href: "/classics", img: "https://images.pexels.com/photos/32957941/pexels-photo-32957941.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" },
];

export default async function HomePage() {
  const [featured, arrivals, stockCount, popular, premium] = await Promise.all([
    getFeatured(6),
    getNewArrivals(3),
    getStockCount(),
    getPopular(3),
    getPremium(3),
  ]);

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-[1560px] px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-4 lg:grid-cols-3">
          <Link href="/estates" className="group border border-white/15 bg-gradient-to-br from-[#1a222b] to-[#080808] p-7 transition hover:border-white/35 md:p-9">
            <p className="text-[10px] tracking-[.35em] text-white/45">PROPERTY · SPACEX ESTATES</p><h2 className="mt-5 text-2xl font-semibold">A place beyond ordinary.</h2><p className="mt-3 text-sm leading-6 text-white/55">Discover residential, commercial and development properties.</p><span className="mt-7 inline-flex items-center gap-2 text-xs font-bold tracking-widest">EXPLORE ESTATES <ArrowUpRight size={14}/></span>
          </Link>
          <Link href="/invest" className="group border border-white/15 bg-[#0b0b0b] p-7 transition hover:border-white/35 md:p-9"><p className="text-[10px] tracking-[.35em] text-white/45">PROJECT INFORMATION</p><h2 className="mt-5 text-2xl font-semibold">SPACEX Invest.</h2><p className="mt-3 text-sm leading-6 text-white/55">Explore project details, development updates and documentation.</p><span className="mt-7 inline-flex items-center gap-2 text-xs font-bold tracking-widest">DISCOVER PROJECTS <ArrowUpRight size={14}/></span></Link>
          <Link href="/ai" className="group border border-white/15 bg-[#0b0b0b] p-7 transition hover:border-white/35 md:p-9"><p className="text-[10px] tracking-[.35em] text-white/45">INTELLIGENT EXPERIENCE</p><h2 className="mt-5 text-2xl font-semibold">Meet SPACEX AI.</h2><p className="mt-3 text-sm leading-6 text-white/55">Get help navigating vehicles, comparisons and the platform.</p><span className="mt-7 inline-flex items-center gap-2 text-xs font-bold tracking-widest">ASK SPACEX AI <ArrowUpRight size={14}/></span></Link>
        </div>
      </section>

      {/* ═══ BRAND MARQUEE ═══ */}
      <div className="overflow-hidden border-y border-white/10 bg-black py-5">
        <div className="marquee-track gap-0">
          {[...MARQUEE_BRANDS, ...MARQUEE_BRANDS].map((b, i) => (
            <span key={i} className="flex items-center gap-8 pr-8 text-[12px] font-semibold tracking-[0.35em] text-white/40">
              {b} <span className="text-white/20">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ═══ CATEGORIES ═══ */}
      <section className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
        <SectionHeading
          kicker="01 — CATEGORIES"
          title="BROWSE BY CATEGORY"
          right={
            <Link href="/showroom" className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-white/70 transition hover:text-white">
              ALL VEHICLES <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-5">
          {CATEGORY_GRID.map((c, i) => (
            <Reveal key={c.label} delay={(i % 5) as 0 | 1 | 2 | 3} className="h-full">
              <Link href={c.href} className="card-lift group relative block h-44 overflow-hidden rounded-2xl border border-white/10 md:h-56">
                <Image src={c.img} alt={c.label} fill sizes="(max-width: 768px) 50vw, 20vw" className="object-cover transition-transform duration-[1.3s] ease-out group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <span className="absolute bottom-3.5 left-4 text-[13px] font-semibold text-white md:text-[14px]">{c.label}</span>
                <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/50 text-white transition group-hover:bg-white group-hover:text-black">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ FEATURED ═══ */}
      <section id="featured" className="scroll-mt-20 border-y border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
          <SectionHeading
            kicker="02 — SHOWROOM"
            title="FEATURED VEHICLES"
            right={
              <Link href="/showroom" className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-white/70 transition hover:text-white">
                OPEN SHOWROOM <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            }
          />
          {featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          ) : (
            <p className="border border-dashed border-white/20 p-10 text-center text-sm text-white/50">
              Featured vehicles are being prepared — open the showroom to browse the full fleet.
            </p>
          )}
        </div>
      </section>

      {/* ═══ OWNERSHIP PLANS ═══ */}
      <section className="mx-auto grid max-w-[1560px] gap-10 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <Reveal className="flex flex-col justify-center">
          <p className="flex items-center gap-4 text-[11px] font-semibold tracking-[0.45em] text-white/80">
            <span className="inline-block h-[2px] w-10 bg-sky-300/90" />
            MAKE YOUR NEXT MOVE.
          </p>
          <h2 className="mt-5 text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.05] tracking-tight">
            <span className="text-white">OWNERSHIP</span>{" "}
            <span className="bg-gradient-to-b from-white via-[#d7dce2] to-[#8f98a3] bg-clip-text text-transparent">PLANS</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60 md:text-[15px]">
            Full ownership, flexible financing, lease-to-own and fleet packages — with
            transparent USD terms, stated in writing. {stockCount}+ vehicles in stock.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/ownership" className="group inline-flex items-center gap-3 rounded-[10px] bg-white px-7 py-3.5 text-[12px] font-bold tracking-[0.18em] text-black transition hover:bg-white/85">
              VIEW ALL PLANS <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/financing" className="inline-flex items-center gap-3 rounded-[10px] border border-white/50 px-7 py-3.5 text-[12px] font-bold tracking-[0.18em] text-white transition hover:border-white hover:bg-white/10">
              CALCULATOR
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {OWNERSHIP_PLANS.slice(0, 4).map((p, i) => {
            const Icon = PLAN_ICONS[i % PLAN_ICONS.length];
            return (
              <Reveal key={p.key} delay={(i % 2) as 0 | 1} className="h-full">
                <Link
                  href="/ownership"
                  className="card-lift group flex h-full min-h-[190px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0c0c0c] p-5 text-center md:min-h-[220px] md:p-7"
                >
                  <Icon className="h-8 w-8 text-sky-200/90 md:h-9 md:w-9" strokeWidth={1.25} />
                  <span className="mt-2 text-[13px] font-semibold text-white md:text-[15px]">{p.title.replace(" Packages", "")}</span>
                  <span className="text-xs text-white/50">{p.tag}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.22em] text-white/0 transition-all group-hover:text-white/80">
                    LEARN MORE <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ═══ POPULAR + PREMIUM ═══ */}
      <section className="border-y border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
          <Reveal className="mb-8 flex items-center gap-3">
            <Flame className="h-5 w-5 text-sky-200/90" strokeWidth={1.5} />
            <h2 className="font-display text-lg tracking-[0.12em] text-white md:text-xl">POPULAR RIGHT NOW</h2>
          </Reveal>
          {popular.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {popular.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
          <Reveal className="mb-8 mt-14 flex items-center gap-3">
            <Crown className="h-5 w-5 text-sky-200/90" strokeWidth={1.5} />
            <h2 className="font-display text-lg tracking-[0.12em] text-white md:text-xl">PREMIUM COLLECTION</h2>
          </Reveal>
          {premium.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {premium.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ NEW ARRIVALS ═══ */}
      <section className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
        <SectionHeading
          kicker="03 — JUST LANDED"
          title="LATEST ARRIVALS"
          right={
            <Link href="/showroom" className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-white/70 transition hover:text-white">
              VIEW ALL <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          }
        />
        {arrivals.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {arrivals.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        ) : (
          <p className="border border-dashed border-white/20 p-10 text-center text-sm text-white/50">
            New arrivals are being prepared.
          </p>
        )}
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="border-y border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
          <SectionHeading kicker="04 — PROCESS" title="HOW IT WORKS" />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Search, n: "01", t: "Discover & compare", d: "Browse 13 categories, filter by manufacturer, price, fuel and more. Save favourites and compare up to four vehicles side by side." },
              { icon: ClipboardCheck, n: "02", t: "Inspect & verify", d: "Every listing is multi-point inspected. Review the report, book a viewing, and confirm clean papers before you pay." },
              { icon: KeyRound, n: "03", t: "Own & drive", d: "Choose full ownership, financing or lease-to-own with written USD terms — then collect or receive insured delivery." },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i as 0 | 1 | 2} className="rounded-2xl border border-white/10 bg-[#0c0c0c] p-7 md:p-9">
                <div className="flex items-center justify-between">
                  <s.icon className="h-7 w-7 text-sky-200/90" strokeWidth={1.25} />
                  <span className="font-display text-sm text-white/25">{s.n}</span>
                </div>
                <h3 className="font-display mt-5 text-[13px] tracking-[0.15em] text-white">{s.t.toUpperCase()}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{s.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ WHY + ELECTRIC ═══ */}
      <section className="mx-auto max-w-[1560px] px-5 py-20 md:px-8 md:py-24">
        <SectionHeading kicker="05 — ASSURANCE" title="WHY CHOOSE SPACEX" />
        <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, t: "Inspected, every time", d: "Multi-point checks on engine, body and electronics — shared before you pay." },
            { icon: FileCheck2, t: "Clean documents", d: "Customs duty, registration papers and ownership history sorted and handed over." },
            { icon: BadgeDollarSign, t: "Transparent USD pricing", d: "One price source across cards, details, filters and financing. No hidden figures." },
            { icon: Truck, t: "Delivered anywhere", d: "Insured delivery to your door, or collect from our showroom with a full handover." },
          ].map((f, i) => (
            <Reveal key={f.t} delay={(i % 4) as 0 | 1 | 2 | 3} className="bg-[#0a0a0a]">
              <div className="h-full p-7 md:p-9">
                <f.icon className="h-7 w-7 text-white/85" strokeWidth={1.5} />
                <h3 className="font-display mt-5 text-[13px] leading-relaxed tracking-[0.14em] text-white">{f.t.toUpperCase()}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6">
          <Link href="/electric" className="group relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#101D30] to-[#050505] p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="flex items-start gap-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20">
                <Zap className="h-6 w-6 text-white" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-[10px] tracking-[0.35em] text-white/50">ELECTRIC VEHICLE COLLECTION</p>
                <h3 className="font-display mt-2 text-xl tracking-[0.08em] text-white md:text-2xl">GO ELECTRIC WITH CONFIDENCE</h3>
                <p className="mt-2 max-w-xl text-sm text-white/60">Battery health reports, charging guidance and EV support on every electric vehicle.</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-3 rounded-[10px] border border-white/40 px-7 py-3.5 text-[11px] font-bold tracking-[0.25em] text-white transition group-hover:bg-white group-hover:text-black">
              SHOP ELECTRIC <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </Reveal>
      </section>

      {/* ═══ NEWSLETTER ═══ */}
      <section className="border-t border-white/10 bg-[#080808]">
        <div className="mx-auto grid max-w-[1560px] gap-8 px-5 py-16 md:grid-cols-2 md:items-center md:px-8 md:py-20">
          <Reveal>
            <p className="text-[11px] font-semibold tracking-[0.4em] text-white/50">STAY AHEAD</p>
            <h2 className="font-display mt-3 text-[clamp(1.4rem,3.5vw,2.2rem)] text-white">FRESH ARRIVALS, FIRST.</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55">
              New stock, price drops and premium collections — straight to your inbox. No spam, unsubscribe anytime.
            </p>
          </Reveal>
          <Reveal delay={1}>
            <NewsletterForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
