import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Sports Cars",
  description:
    "Sports cars at SPACEX Auto: 911 Carrera, Mustang, Corvette, Supra, M4 and more. Performance machines priced in USD.",
};

export default function SportsCarsPage() {
  return (
    <>
      <PageHero
        kicker="SPORTS CARS"
        title="PURE ADRENALINE."
        subtitle="911 Carrera, Mustang, Corvette, Supra and M4 — track-bred coupes for drivers who feel the road."
        objectPosition="center 50%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="sports" lockCategory />
      </section>
    </>
  );
}
