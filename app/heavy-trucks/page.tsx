import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Heavy & Commercial Trucks",
  description:
    "Heavy trucks at SPACEX Auto: Freightliner, Volvo, Scania and MAN tractors. Fleet pricing available, USD transparent.",
};

export default function HeavyTrucksPage() {
  return (
    <>
      <PageHero
        kicker="HEAVY TRUCKS"
        title="HEAVY INDUSTRY."
        subtitle="Freightliner, Volvo, Scania and MAN tractors — fleet-ready with service records and fleet pricing."
        objectPosition="center 90%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="heavy" lockCategory />
      </section>
    </>
  );
}
