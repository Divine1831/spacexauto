import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Supercars",
  description:
    "Supercars at SPACEX Auto: Ferrari, Lamborghini, McLaren and Aston Martin flagships. Collector-grade machines in USD.",
};

export default function SupercarsPage() {
  return (
    <>
      <PageHero
        kicker="SUPERCARS"
        title="BEYOND FAST."
        subtitle="Ferrari, Lamborghini, McLaren and Aston Martin — V8, V10 and V12 flagships for the apex of ownership."
        objectPosition="center 15%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="supercar" lockCategory />
      </section>
    </>
  );
}
