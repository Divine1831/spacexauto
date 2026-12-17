import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ShowroomClient from "@/components/ShowroomClient";

export const metadata: Metadata = {
  title: "Showroom — All Vehicles",
  description:
    "Browse the full SPACEX Auto fleet: luxury cars, SUVs, sports cars, supercars, electric vehicles, motorcycles, trucks and cyber trucks. Transparent USD pricing, search and filters.",
};

export default async function ShowroomPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; manufacturer?: string; category?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <PageHero
        kicker="SPACEX SHOWROOM"
        title="ALL VEHICLES."
        subtitle="Every vehicle in the fleet — searchable, filterable and priced transparently in USD. Inspected before listing, duty cleared, ready for handover."
        objectPosition="center 25%"
      />
      <section className="mx-auto max-w-[1560px] px-5 pb-24 pt-10 md:px-8">
        <ShowroomClient
          initialSearch={sp.search || ""}
          initialManufacturer={sp.manufacturer || ""}
          presetCategory={sp.category || ""}
        />
      </section>
    </>
  );
}
