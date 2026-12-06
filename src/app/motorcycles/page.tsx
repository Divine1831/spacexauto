import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Motorcycles",
  description:
    "Motorcycles at SPACEX Auto: superbikes, adventure, touring and electric motorcycles from Ducati, Kawasaki, BMW Motorrad and Zero.",
};

export default function MotorcyclesPage() {
  return (
    <>
      <PageHero
        kicker="MOTORCYCLES"
        title="BUILT FOR VELOCITY."
        subtitle="Superbikes, adventure tourers and electric motorcycles — serviced, inspected and ready to ride."
        objectPosition="center 75%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        <ShowroomClient presetCategory="motorcycle" lockCategory />
      </section>
    </>
  );
}
