import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Electric Vehicles",
  description:
    "Electric vehicles at SPACEX Auto: Tesla Model S, Model 3, Model X, Model Y, Porsche Taycan and more. Battery certified, charging guidance included.",
};

export default function ElectricPage() {
  return (
    <>
      <PageHero
        kicker="ELECTRIC VEHICLES"
        title="SILENT POWER."
        subtitle="Tesla Model S, 3, X and Y, Porsche Taycan and more — every EV ships with a battery health report and charging guidance."
        objectPosition="center 60%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="electric" lockCategory />
      </section>
    </>
  );
}
