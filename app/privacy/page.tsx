import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "SPACEX Auto privacy policy — how we collect, use and protect your information.",
};

const SECTIONS = [
  { t: "Information we collect", d: "Contact details you provide (name, phone, email), vehicle interests, enquiry and viewing requests, financing application details, and basic usage analytics. Account passwords are stored as irreversible hashes — never in plain text." },
  { t: "How we use it", d: "To respond to enquiries, arrange viewings, process financing applications, improve our inventory and services, and meet legal obligations. We do not sell your personal information." },
  { t: "Sharing", d: "We share data only with service providers required to operate the marketplace (e.g. hosting, delivery, payment verification) and where required by law. Financing partners receive application data only with your consent." },
  { t: "Your rights", d: "You may request access, correction or deletion of your personal data at any time via godwinthankgod683@gmail.com. Account holders can update contact information from the My Account page." },
  { t: "Security", d: "Admin and customer sessions use signed, expiring tokens over HTTPS. Admin routes and APIs are protected server-side. No service credentials are exposed in frontend code." },
  { t: "Cookies & local storage", d: "We use essential cookies for authentication sessions, and local storage on your device for wishlist and comparison lists. No advertising trackers are required to use the site." },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero kicker="LEGAL" title="PRIVACY POLICY." subtitle="How SPACEX Auto collects, uses and protects your information." objectPosition="center 30%" />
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
        <p className="mt-8 text-xs text-white/40">Last updated: {new Date().getFullYear()}. Contact <a href="mailto:godwinthankgod683@gmail.com" className="text-white/70 underline underline-offset-2 hover:text-white">godwinthankgod683@gmail.com</a> for privacy requests.</p>
      </section>
    </>
  );
}
