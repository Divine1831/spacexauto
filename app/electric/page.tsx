import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Electric Vehicles",
  description:
    "Explore electric vehicle listings and model information, with specifications and battery details shown where verified for each listing.",
};

export default function ElectricPage() {
  return (
    <>
      <PageHero
        kicker="ELECTRIC VEHICLES"
        title="SILENT POWER."
        subtitle="Explore electric vehicle listings, with model specifications and battery information shown where verified for the individual listing."
        objectPosition="center 60%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="electric" lockCategory />
      </section>
    </>
  );
}
