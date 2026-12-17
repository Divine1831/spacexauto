import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Buses & Coaches",
  description:
    "Buses at SPACEX Auto: touring coaches and intercity buses for transport operations. Fleet-ready, priced in USD.",
};

export default function BusesPage() {
  return (
    <>
      <PageHero
        kicker="BUSES & COACHES"
        title="MOVE MORE PEOPLE."
        subtitle="Touring coaches and intercity buses — fleet-ready with service history for transport operations."
        objectPosition="center 45%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient presetCategory="bus" lockCategory />
      </section>
    </>
  );
}
