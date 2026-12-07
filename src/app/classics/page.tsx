import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Classic & Collector Vehicles",
  description:
    "Classic vehicles at SPACEX Auto: collector Mercedes-Benz, Mustang, Corvette and vintage icons with documented provenance.",
};

export default function ClassicsPage() {
  return (
    <>
      <PageHero
        kicker="CLASSIC & COLLECTOR"
        title="TIMELESS MACHINES."
        subtitle="Collector Mercedes-Benz, Mustang, Corvette and vintage icons — restoration status and provenance documented."
        objectPosition="center 5%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="classic" lockCategory />
      </section>
    </>
  );
}
