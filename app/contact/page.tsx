import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send a message to SPACEX Auto using the online enquiry form.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        kicker="CONTACT US"
        title="SEND US A MESSAGE."
        subtitle="For vehicle availability, inspections, financing estimates and delivery enquiries, use the form below."
        objectPosition="center 20%"
      />
      <section className="mx-auto max-w-[900px] px-5 py-14 md:px-8 md:py-20">
        <Reveal className="border border-white/12 bg-[#0c0c0c] p-6 md:p-8">
          <h2 className="font-display text-sm tracking-[0.25em] text-white">SEND A MESSAGE</h2>
          <p className="mb-6 mt-2 text-sm text-white/55">Share your enquiry and the team will review your message.</p>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
