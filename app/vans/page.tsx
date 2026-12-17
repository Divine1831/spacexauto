import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Vans & Commercial Vehicles",
  description:
    "Vans at SPACEX Auto: Sprinter, Transit, HiAce and Transporter. Cargo and crew solutions for business, in USD.",
};

export default function VansPage() {
  return (
    <>
      <PageHero
        kicker="VANS & COMMERCIAL"
        title="BUSINESS IN MOTION."
        subtitle="Sprinter, Transit, HiAce and Transporter — cargo vans and crew carriers that keep operations moving."
        objectPosition="center 10%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="van" lockCategory />
      </section>
    </>
  );
}
