import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Luxury Cars",
  description:
    "Luxury cars at SPACEX Auto: Mercedes-Benz, BMW, Porsche, Audi, Lexus, Range Rover and Rolls-Royce. Verified, duty cleared, priced in USD.",
};

export default function CarsPage() {
  return (
    <>
      <PageHero
        kicker="LUXURY CARS"
        title="PRESENCE, PERFECTED."
        subtitle="Mercedes-Benz, BMW, Porsche, Audi, Lexus, Range Rover and Rolls-Royce — inspected flagships with clean papers and USD pricing."
        objectPosition="center 40%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="luxury" lockCategory />
      </section>
    </>
  );
}
