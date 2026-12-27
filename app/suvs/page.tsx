import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "SUVs & Crossovers",
  description:
    "SUVs at SPACEX Auto: Range Rover, G-Class, Land Cruiser, X5, Cayenne and more. Inspected, duty cleared, priced in USD.",
};

export default function SuvsPage() {
  return (
    <>
      <PageHero
        kicker="SUVS & CROSSOVERS"
        title="COMMAND EVERY ROAD."
        subtitle="Range Rover, G-Class, Land Cruiser, X5, Cayenne and more — family-ready flagships with all-terrain confidence."
        objectPosition="center 35%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="suv" lockCategory />
      </section>
    </>
  );
}
