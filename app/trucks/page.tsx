import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Trucks & Utility Vehicles",
  description:
    "Trucks at SPACEX Auto: heavy-duty trucks, luxury pickups, commercial and off-road trucks. Fleet packages available.",
};

export default function TrucksPage() {
  return (
    <>
      <PageHero
        kicker="TRUCKS & UTILITY"
        title="RAW CAPABILITY."
        subtitle="Heavy-duty, luxury pickups, commercial and off-road trucks — plus fleet packages for business operations."
        objectPosition="center 85%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="truck" lockCategory />
      </section>
    </>
  );
}
