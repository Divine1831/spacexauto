import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Cyber Trucks",
  description:
    "Cyber trucks at SPACEX Auto: Tesla Cybertruck electric pickups — Cyberbeast and All-Wheel Drive. The future, delivered.",
};

export default function CyberTrucksPage() {
  return (
    <>
      <PageHero
        kicker="CYBER TRUCKS"
        title="THE FUTURE, ARMORED."
        subtitle="Tesla Cybertruck electric pickups — stainless exoskeleton, steer-by-wire and supercar pace with 11,000-lb towing."
        objectPosition="center 15%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="cyber" lockCategory />
      </section>
    </>
  );
}
