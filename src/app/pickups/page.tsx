import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Pickup Trucks",
  description:
    "Pickup trucks at SPACEX Auto: Raptor, Hilux, RAM, Sierra, Ranger and more. Work-ready and off-road capable, priced in USD.",
};

export default function PickupsPage() {
  return (
    <>
      <PageHero
        kicker="PICKUP TRUCKS"
        title="BUILT TO HAUL."
        subtitle="Raptor, Hilux, RAM, Sierra and Ranger — double-cabs and full-size pickups for work and adventure."
        objectPosition="center 80%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="pickup" lockCategory />
      </section>
    </>
  );
}
