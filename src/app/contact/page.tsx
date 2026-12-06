import type { Metadata } from "next";
import { MapPin, Mail, Phone, Clock } from "lucide-react";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { SITE, WHATSAPP_LINK } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact SPACEX Auto — showroom visits, WhatsApp sales advisors, email and support. Victoria Island, Lagos. Mon–Sat 9am–6pm.",
};

export default function ContactPage() {
  const cards = [
    { icon: MapPin, t: "VISIT THE SHOWROOM", d: SITE.address },
    { icon: Phone, t: "CALL / WHATSAPP", d: `${SITE.phone} — replies within minutes` },
    { icon: Mail, t: "EMAIL", d: SITE.email },
    { icon: Clock, t: "SHOWROOM HOURS", d: SITE.hours },
  ];
  return (
    <>
      <PageHero
        kicker="CONTACT"
        title="TALK TO A MOBILITY ADVISOR."
        subtitle="Availability, inspections, financing estimates and delivery — reach us on WhatsApp, by phone, email, or the form below."
        objectPosition="center 20%"
      />
      <section className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <Reveal key={c.t} delay={(i % 4) as 0 | 1 | 2 | 3} className="border border-white/10 bg-[#0b0b0b] p-6">
              <c.icon className="h-6 w-6 text-white/85" strokeWidth={1.5} />
              <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-white/45">{c.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{c.d}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <Reveal className="border border-white/12 bg-[#0c0c0c] p-6 md:p-8">
            <h2 className="font-display text-sm tracking-[0.25em] text-white">SEND A MESSAGE</h2>
            <p className="mb-6 mt-2 text-sm text-white/55">We respond fast during showroom hours.</p>
            <ContactForm />
          </Reveal>
          <div className="flex flex-col gap-4">
            <Reveal delay={1} className="border border-[#25D366]/30 bg-[#25D366]/10 p-6 md:p-8">
              <h2 className="font-display text-sm tracking-[0.2em] text-white">WHATSAPP — FASTEST</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/65">
                Chat with a sales advisor now. Share the vehicle name and we will confirm
                availability, inspection status and delivery options.
              </p>
              <a
                href={WHATSAPP_LINK(`Hello ${SITE.name} Auto, I have a question about your vehicles.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center bg-[#25D366] px-6 py-4 text-[11px] font-bold tracking-[0.25em] text-white transition hover:brightness-110"
              >
                OPEN WHATSAPP CHAT
              </a>
            </Reveal>
            <Reveal delay={2} className="relative flex-1 overflow-hidden border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero-rocket.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" loading="lazy" />
              <div className="absolute inset-0 bg-black/60" />
              <div className="relative p-6 md:p-8">
                <h2 className="font-display text-sm tracking-[0.2em] text-white">BOOK A VIEWING</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  See any vehicle in person before you decide. Viewings at the showroom,
                  Mon–Sat, 9:00am–6:00pm.
                </p>
                <a href="/showroom" className="btn-ghost-line mt-6 inline-flex items-center justify-center border border-white/50 px-6 py-3.5 text-[11px] font-bold tracking-[0.25em] text-white">
                  CHOOSE A VEHICLE
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
