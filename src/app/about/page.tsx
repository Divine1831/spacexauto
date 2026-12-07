import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Rocket, Eye, Gem } from "lucide-react";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { getStockCount } from "@/lib/server-vehicles";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About SPACEX",
  description:
    "About SPACEX Auto — an independent premium automotive marketplace for luxury cars, EVs, motorcycles and trucks. Drive beyond limits.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const stock = await getStockCount();
  return (
    <>
      <PageHero
        kicker="ABOUT SPACEX"
        title="DRIVE BEYOND LIMITS."
        subtitle="An independent premium automotive marketplace — aerospace-grade ambition, luxury showroom discipline, and transparent USD dealing for international and Nigerian customers."
        objectPosition="center 30%"
      />

      <section className="mx-auto grid max-w-[1500px] gap-10 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.4em] text-white/50">OUR STORY</p>
          <h2 className="font-display mt-4 text-[clamp(1.5rem,3.5vw,2.3rem)] leading-snug text-white">
            GOOD VEHICLES.
            <br />
            HONEST DEALING.
          </h2>
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-white/65">
            <p>
              SPACEX Auto brings in clean, inspected luxury and foreign-used vehicles and sells them
              the way we would want to buy one — clear prices in USD, clear papers, no surprises on
              handover day.
            </p>
            <p>
              From Mercedes-Benz flagships and Porsche sports cars to Tesla electric vehicles,
              superbikes and heavy-duty trucks, every listing passes a multi-point inspection on
              engine, body and electronics before it reaches the showroom.
            </p>
            <p>
              We serve international customers as well as customers across Nigeria, with insured
              delivery, financing guidance and after-sales support.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/showroom" className="inline-flex items-center gap-3 bg-white px-8 py-4 text-[12px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85">
              BROWSE SHOWROOM <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-ghost-line inline-flex items-center gap-3 border border-white/50 px-8 py-4 text-[12px] font-bold tracking-[0.25em] text-white">
              TALK TO US
            </Link>
          </div>
        </Reveal>
        <Reveal delay={1}>
          <div className="relative h-[320px] overflow-hidden border border-white/10 md:h-[480px]">
            <Image
              src="https://images.pexels.com/photos/5050535/pexels-photo-5050535.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
              alt="SPACEX showroom with premium vehicles"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex gap-8">
              <div><p className="font-display text-2xl text-white">{stock}+</p><p className="mt-1 text-[10px] tracking-[0.3em] text-white/60">IN STOCK</p></div>
              <div><p className="font-display text-2xl text-white">05</p><p className="mt-1 text-[10px] tracking-[0.3em] text-white/60">CATEGORIES</p></div>
              <div><p className="font-display text-2xl text-white">100%</p><p className="mt-1 text-[10px] tracking-[0.3em] text-white/60">INSPECTED</p></div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-white/10 bg-[#080808]">
        <div className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-24">
          <SectionHeading kicker="WHAT WE STAND FOR" title="THE SPACEX STANDARD" />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: Rocket, t: "Futuristic ambition", d: "We curate the next generation of mobility — electric flagships, cyber trucks and performance machines — with aerospace-grade attention to detail." },
              { icon: Eye, t: "Radical transparency", d: "One USD price source across cards, details, filters and financing. Inspection reports shared before payment. Terms in writing, always." },
              { icon: Gem, t: "Luxury without theatre", d: "Premium vehicles, minimalist experience, honest answers. No pressure, no inflated figures, no stories — just good vehicles and clean handover." },
            ].map((v, i) => (
              <Reveal key={v.t} delay={i as 0 | 1 | 2} className="border border-white/10 bg-[#0c0c0c] p-8">
                <v.icon className="h-7 w-7 text-white" strokeWidth={1.5} />
                <h3 className="font-display mt-5 text-[13px] tracking-[0.15em] text-white">{v.t.toUpperCase()}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{v.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-16 md:px-10 md:py-20">
        <Reveal className="border border-white/12 bg-[#0b0b0b] p-8 md:p-12">
          <p className="text-[11px] font-semibold tracking-[0.4em] text-white/50">INDEPENDENCE & IDENTITY</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/65">
            {SITE.name} Auto ({SITE.domain.replace("https://", "")}) is an independent automotive business.
            It is not owned by, operated by, endorsed by, or affiliated with SpaceX, Inc. The SPACEX Auto
            wordmark is an original automotive identity. Manufacturer names — including Mercedes-Benz, BMW,
            Porsche, Audi, Lexus, Range Rover, Rolls-Royce, Tesla, Ford, Toyota, Ducati, Kawasaki and others —
            are displayed solely to accurately identify vehicles offered for sale, and do not imply that those
            vehicles are manufactured by, or that SPACEX Auto is affiliated with, those manufacturers.
          </p>
        </Reveal>
      </section>
    </>
  );
}
