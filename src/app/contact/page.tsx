import type { Metadata } from "next";
import { MapPin, Mail, Phone, Clock, MessageCircle } from "lucide-react";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { SITE, WHATSAPP_LINK, WHATSAPP_DIRECT, TEL_LINK, MAILTO_LINK } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact SPACEX Auto — call 07066202954, WhatsApp, email godwinthankgod683@gmail.com, or visit our Lagos showroom. Mon–Sat 9am–6pm.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        kicker="CONTACT US"
        title="TALK TO A MOBILITY ADVISOR."
        subtitle="Availability, inspections, financing estimates and delivery — call, WhatsApp, email, or send the form below."
        objectPosition="center 20%"
      />
      <section className="mx-auto max-w-[1560px] px-5 py-14 md:px-8 md:py-20">
        {/* Quick actions */}
        <Reveal className="grid gap-3 sm:grid-cols-3">
          <a
            href={TEL_LINK}
            className="group flex items-center justify-center gap-3 rounded-[10px] bg-white px-6 py-4 text-[12px] font-bold tracking-[0.18em] text-black transition hover:bg-white/85"
          >
            <Phone className="h-4 w-4" />
            CALL {SITE.phone}
          </a>
          <a
            href={WHATSAPP_DIRECT}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-3 rounded-[10px] bg-[#25D366] px-6 py-4 text-[12px] font-bold tracking-[0.18em] text-white transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" />
            WHATSAPP US
          </a>
          <a
            href={MAILTO_LINK}
            className="btn-ghost-line flex items-center justify-center gap-3 rounded-[10px] border border-white/50 px-6 py-4 text-[12px] font-bold tracking-[0.18em] text-white"
          >
            <Mail className="h-4 w-4" />
            EMAIL US
          </a>
        </Reveal>

        {/* Info cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal delay={0} className="border border-white/10 bg-[#0b0b0b] p-6">
            <MapPin className="h-6 w-6 text-white/85" strokeWidth={1.5} />
            <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-white/45">VISIT THE SHOWROOM</p>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{SITE.address}</p>
          </Reveal>
          <Reveal delay={1} className="border border-white/10 bg-[#0b0b0b] p-6">
            <Phone className="h-6 w-6 text-white/85" strokeWidth={1.5} />
            <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-white/45">CALL / WHATSAPP</p>
            <a href={TEL_LINK} className="mt-2 block text-sm font-semibold text-white underline-offset-4 hover:underline">
              {SITE.phone}
            </a>
            <a href={TEL_LINK} className="block text-xs text-white/55 hover:text-white">
              {SITE.phoneIntl}
            </a>
            <p className="mt-1 text-xs text-white/45">Replies within minutes</p>
          </Reveal>
          <Reveal delay={2} className="border border-white/10 bg-[#0b0b0b] p-6">
            <Mail className="h-6 w-6 text-white/85" strokeWidth={1.5} />
            <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-white/45">EMAIL</p>
            <a href={MAILTO_LINK} className="mt-2 block break-all text-sm font-semibold text-white underline-offset-4 hover:underline">
              {SITE.email}
            </a>
            <p className="mt-1 text-xs text-white/45">Tap to compose an email</p>
          </Reveal>
          <Reveal delay={3} className="border border-white/10 bg-[#0b0b0b] p-6">
            <Clock className="h-6 w-6 text-white/85" strokeWidth={1.5} />
            <p className="mt-4 text-[10px] font-semibold tracking-[0.3em] text-white/45">SHOWROOM HOURS</p>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{SITE.hours}</p>
          </Reveal>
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
                Chat with a sales advisor now on <a href={WHATSAPP_DIRECT} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline-offset-4 hover:underline">{SITE.phoneIntl}</a>.
                Share the vehicle name and we will confirm availability, inspection status and delivery options.
              </p>
              <a
                href={WHATSAPP_LINK(`Hello ${SITE.name} Auto, I have a question about your vehicles.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#25D366] px-6 py-4 text-[11px] font-bold tracking-[0.25em] text-white transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" /> OPEN WHATSAPP CHAT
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
                  Mon–Sat, 9:00am–6:00pm. Prefer to call? <a href={TEL_LINK} className="font-semibold text-white underline-offset-4 hover:underline">{SITE.phone}</a>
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
