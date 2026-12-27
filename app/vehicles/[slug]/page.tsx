
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, ShieldCheck, FileCheck2, Truck, Eye } from "lucide-react";
import VehicleGallery from "@/components/VehicleGallery";
import VehicleCard from "@/components/VehicleCard";
import VehicleActions from "@/components/VehicleActions";
import ShareButton from "@/components/ShareButton";
import { VehicleFormsTabs } from "@/components/VehicleForms";
import FinancingCalculator from "@/components/FinancingCalculator";
import Reveal from "@/components/Reveal";
import { getVehicleBySlug, getAllSlugs } from "@/lib/server-vehicles";
import { formatUSD, formatMileage, financeEstimate } from "@/lib/format";
import { categoryLabel, conditionLabel, availabilityLabel, SITE, CONTACT_LINK } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.slice(0, 40).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { vehicle } = await getVehicleBySlug(slug);

  if (!vehicle) return { title: "Vehicle not found" };

  const images = (vehicle.images as string[]) ?? [];
  const displayedPrice = formatUSD(vehicle.priceUsd);
  const title = `${vehicle.manufacturer} ${vehicle.name} ${vehicle.year}${vehicle.trim ? ` ${vehicle.trim}` : ""} — ${displayedPrice}`;

  return {
    title,
    description: `${vehicle.manufacturer} ${vehicle.name} (${vehicle.year}) for sale at SPACEX Auto. ${conditionLabel(vehicle.condition)}, ${formatMileage(vehicle.mileageKm)}, ${displayedPrice}. Inspected, duty cleared.`,
    alternates: { canonical: `https://spacexauto.ng/vehicles/${vehicle.slug}` },
    openGraph: {
      title: `${vehicle.manufacturer} ${vehicle.name} — ${displayedPrice}`,
      description: `${vehicle.manufacturer} ${vehicle.name} (${vehicle.year}) · ${conditionLabel(vehicle.condition)} · SPACEX Auto`,
      images: images[0] ? [{ url: images[0] }] : undefined,
    },
  };
}

const NP = "Not provided";

export default async function VehicleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { vehicle, related } = await getVehicleBySlug(slug);

  // TypeScript null check: return notFound() when the vehicle does not exist.
  if (!vehicle) return notFound();

  const images = (vehicle.images as string[]) ?? [];
  const features = (vehicle.features as string[]) ?? [];
  const specs = (vehicle.specifications as Record<string, string>) ?? {};
  const sold = vehicle.availability === "sold";
  const isQuote = false;

  const discount =
    vehicle.originalPriceUsd && vehicle.originalPriceUsd > vehicle.priceUsd
      ? vehicle.originalPriceUsd - vehicle.priceUsd
      : 0;

  const fromMonthly = financeEstimate(
    vehicle.priceUsd,
    Math.round(vehicle.priceUsd * 0.2),
    24,
    12
  ).monthly;

  const enquiryLink = `${CONTACT_LINK}?subject=${encodeURIComponent(
    `Vehicle enquiry: ${vehicle.manufacturer} ${vehicle.name} (${vehicle.year})`
  )}`;

  const specRows: [string, string][] = [
    ["Trim / Variant", vehicle.trim || NP],
    [
      "Mileage",
      vehicle.mileageKm === null || vehicle.mileageKm === undefined
        ? NP
        : formatMileage(vehicle.mileageKm),
    ],
    ["Transmission", vehicle.transmission || NP],
    ["Fuel", vehicle.fuelType || NP],
    ["Body", vehicle.bodyType || categoryLabel(vehicle.category)],
    ["Seats", vehicle.seats ? String(vehicle.seats) : NP],
    ["Doors", vehicle.doors ? String(vehicle.doors) : NP],
    ["Exterior", vehicle.exteriorColor || NP],
    ["Interior", vehicle.interiorColor || NP],
    ["Country of Origin", vehicle.countryOfOrigin || NP],
    ...(vehicle.vin ? [["VIN", vehicle.vin] as [string, string]] : []),
    ...Object.entries(specs),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${vehicle.manufacturer} ${vehicle.name} ${vehicle.year}`,
    brand: vehicle.manufacturer,
    category: categoryLabel(vehicle.category),
    image: images,
    description:
      vehicle.description ||
      `${vehicle.manufacturer} ${vehicle.name} for sale at SPACEX Auto.`,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: vehicle.priceUsd,
      availability: sold
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      url: `https://spacexauto.ng/vehicles/${vehicle.slug}`,
    },
  };

  return (
    <div className="pt-[76px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        className="mx-auto flex max-w-[1560px] items-center gap-1.5 overflow-x-auto whitespace-nowrap px-5 py-5 text-xs text-white/50 md:px-8"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/showroom" className="hover:text-white">
          Showroom
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-white/85">
          {vehicle.manufacturer} {vehicle.name}
        </span>
      </nav>

      <div className="mx-auto grid max-w-[1560px] gap-8 px-5 pb-20 md:px-8 lg:grid-cols-[1.15fr_1fr]">
        {/* Left: gallery + details */}
        <div>
          <VehicleGallery
            images={images}
            name={`${vehicle.manufacturer} ${vehicle.name}`}
          />

          {/* Description */}
          <Reveal className="mt-8 border border-white/10 bg-[#0b0b0b] p-6 md:p-8">
            <h2 className="font-display text-sm tracking-[0.25em] text-white">
              ABOUT THIS VEHICLE
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/70">
              {vehicle.description ||
                "Full description available on request. Contact our team for the inspection report."}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xs text-white/55">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Multi-point inspected
              </span>
              <span className="inline-flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-300" />
                {vehicle.dutyCleared
                  ? "Duty cleared · clean papers"
                  : "Papers available on request"}
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-emerald-300" />
                {vehicle.location} · delivery available
              </span>
              <span className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4 text-white/40" />
                {(vehicle.views ?? 0).toLocaleString()} views
              </span>
            </div>
          </Reveal>

          {/* Features */}
          {features.length > 0 && (
            <Reveal className="mt-6 border border-white/10 bg-[#0b0b0b] p-6 md:p-8">
              <h2 className="font-display text-sm tracking-[0.25em] text-white">
                FEATURES & EQUIPMENT
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm text-white/70"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                    {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {/* Specs */}
          <Reveal className="mt-6 border border-white/10 bg-[#0b0b0b] p-6 md:p-8">
            <h2 className="font-display text-sm tracking-[0.25em] text-white">
              FULL SPECIFICATIONS
            </h2>
            <dl className="mt-5 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {specRows.map(([k, v]) => (
                <div key={k} className="bg-[#0d0d0d] px-5 py-3.5">
                  <dt className="text-[10px] font-semibold tracking-[0.25em] text-white/45">
                    {k.toUpperCase()}
                  </dt>
                  <dd
                    className={`mt-1 text-sm font-medium ${
                      v === NP ? "text-white/35" : "text-white"
                    }`}
                  >
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* Financing calculator */}
          <Reveal className="mt-6">
            <FinancingCalculator defaultPrice={vehicle.priceUsd} compact />
          </Reveal>
        </div>

        {/* Right: sticky summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-[11px] font-semibold tracking-[0.35em] text-white/50">
            {vehicle.manufacturer.toUpperCase()} · {vehicle.year}
          </p>

          <h1 className="font-display mt-3 text-[clamp(1.4rem,3vw,2.2rem)] leading-tight text-white">
            {vehicle.name}
          </h1>

          {vehicle.trim && (
            <p className="mt-1.5 text-sm tracking-[0.12em] text-white/60">
              {vehicle.trim}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] ${
                sold
                  ? "border-red-500/50 text-red-300"
                  : "border-emerald-400/40 text-emerald-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  sold ? "bg-red-400" : "bg-emerald-300"
                }`}
              />
              {availabilityLabel(vehicle.availability).toUpperCase()}
            </span>

            <span className="border border-white/15 px-3 py-1.5 text-[11px] tracking-[0.12em] text-white/70">
              {conditionLabel(vehicle.condition)}
            </span>

            <span className="border border-white/15 px-3 py-1.5 text-[11px] tracking-[0.12em] text-white/70">
              {categoryLabel(vehicle.category)}
            </span>

            {vehicle.bodyType && (
              <span className="border border-white/15 px-3 py-1.5 text-[11px] tracking-[0.12em] text-white/70">
                {vehicle.bodyType}
              </span>
            )}

            <span className="border border-sky-300/30 px-3 py-1.5 text-[11px] tracking-[0.12em] text-sky-200/90">
              Fixed price
            </span>
          </div>

          <div className="mt-6 border-y border-white/10 py-6">
            <p className="text-[10px] tracking-[0.3em] text-white/45">
              PRICE — USD ONLY
            </p>

            {discount > 0 && (
              <div className="mt-2 flex items-center gap-3">
                <p className="text-lg text-white/40 line-through">
                  {formatUSD(vehicle.originalPriceUsd!)}
                </p>
                <span className="bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-emerald-200">
                  SAVE {formatUSD(discount)}
                </span>
              </div>
            )}

            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <p className="text-[clamp(1.5rem,3vw,2.2rem)] font-bold tracking-tight text-white">
                {formatUSD(vehicle.priceUsd)}
              </p>
              {!isQuote && vehicle.negotiable && (
                <span className="text-xs text-white/50">Negotiable</span>
              )}
            </div>

            {false && vehicle.priceType === "quote" && (
              <p className="mt-1 text-xs text-sky-200/80">
                Final price confirmed on request — contact sales.
              </p>
            )}

            {isQuote && (
              <p className="mt-1 text-xs text-white/55">
                Pricing is confirmed individually for the exact vehicle and specification.
              </p>
            )}

            {!isQuote && (
              <div className="mt-4 flex items-center justify-between border border-white/12 bg-[#0c0c0c] px-5 py-4">
                <span className="text-sm text-white/65">
                  Finance from (est.)
                </span>
                <span className="text-lg font-bold text-white">
                  {formatUSD(fromMonthly)}
                  <span className="text-xs font-normal text-white/50">
                    {" "}/month
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-3">
            <a
              href={enquiryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-white px-6 py-4 text-[12px] font-bold tracking-[0.22em] text-black transition hover:bg-white/85"
            >
              EMAIL ENQUIRY
            </a>

            <VehicleActions slug={vehicle.slug} />

            <ShareButton
              title={`${vehicle.manufacturer} ${vehicle.name}`}
              text={`${vehicle.manufacturer} ${vehicle.name} (${vehicle.year}) — ${formatUSD(vehicle.priceUsd)} at SPACEX Auto`}
            />
          </div>

          <div className="mt-6">
            <VehicleFormsTabs vehicle={vehicle} />
          </div>

          <div className="mt-6 border border-white/12 bg-[#0c0c0c] p-5">
            <p className="text-[10px] tracking-[0.3em] text-white/45">
              SOLD BY
            </p>
            <p className="mt-2 text-sm font-semibold text-white">
              SPACEX Auto — Verified Dealer
            </p>
            <p className="mt-1 text-xs text-white/50">
              {vehicle.location} · {SITE.hours}
            </p>
            <a
              href={enquiryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-line mt-4 inline-flex w-full items-center justify-center border border-white/40 px-4 py-3 text-[11px] font-bold tracking-[0.2em] text-white"
            >
              CONTACT SELLER
            </a>
          </div>

          <p className="mt-4 text-center text-[11px] text-white/40">
            Prefer to write?{" "}
            <a
              href={CONTACT_LINK}
              className="font-semibold text-white/70 underline-offset-2 hover:text-white hover:underline"
            >
              Contact our team
            </a>{" "}
            · {SITE.hours}
          </p>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-white/10 bg-[#080808]">
          <div className="mx-auto max-w-[1560px] px-5 py-16 md:px-8 md:py-20">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-lg tracking-[0.15em] text-white md:text-xl">
                YOU MAY ALSO LIKE
              </h2>
              <Link
                href="/showroom"
                className="text-[11px] font-semibold tracking-[0.25em] text-white/60 hover:text-white"
              >
                VIEW ALL
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {related.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
