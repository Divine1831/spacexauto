"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, GitCompareArrows, Gauge, Fuel, Cog, ArrowUpRight } from "lucide-react";
import { formatUSD, formatMileage } from "@/lib/format";
import { categoryLabel, conditionLabel } from "@/lib/site";
import { isWishlisted, toggleWishlist, isCompared, toggleCompare } from "@/lib/lists";
import type { Vehicle } from "@/db/schema";

export default function VehicleCard({ vehicle, priority = false }: { vehicle: Vehicle; priority?: boolean }) {
  const [wished, setWished] = useState(false);
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    setWished(isWishlisted(vehicle.slug));
    setCompared(isCompared(vehicle.slug));
  }, [vehicle.slug]);

  const images = (vehicle.images as string[]) ?? [];
  const cover = images[0] || "/images/hero-rocket.jpg";
  const sold = vehicle.availability === "sold";

  return (
    <article className="card-lift group relative flex flex-col overflow-hidden border border-white/10 bg-[#0d0d0d]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Link href={`/vehicles/${vehicle.slug}`} aria-label={`View ${vehicle.name}`}>
          <Image
            src={cover}
            alt={`${vehicle.manufacturer} ${vehicle.name}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={priority}
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {vehicle.featured && (
            <span className="bg-white px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-black">FEATURED</span>
          )}
          {vehicle.newArrival && (
            <span className="border border-white/60 bg-black/60 px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-white backdrop-blur">NEW ARRIVAL</span>
          )}
          {sold && (
            <span className="bg-red-600 px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-white">SOLD</span>
          )}
        </div>

        {/* actions */}
        <div className="absolute right-3 top-3 flex gap-2">
          <button
            onClick={() => setWished(toggleWishlist(vehicle.slug))}
            aria-label="Add to wishlist"
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
              wished ? "bg-white text-black" : "bg-black/50 text-white hover:bg-black/80"
            }`}
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-black" : ""}`} />
          </button>
          <button
            onClick={() => setCompared(toggleCompare(vehicle.slug))}
            aria-label="Add to compare"
            className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
              compared ? "bg-white text-black" : "bg-black/50 text-white hover:bg-black/80"
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
        </div>

        <span className="absolute bottom-3 left-3 text-[10px] font-semibold tracking-[0.25em] text-white/80">
          {categoryLabel(vehicle.category).toUpperCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-semibold tracking-[0.3em] text-white/45">
          {vehicle.manufacturer.toUpperCase()} · {vehicle.year}
        </p>
        <Link href={`/vehicles/${vehicle.slug}`} className="mt-1.5 block">
          <h3 className="font-display text-[15px] leading-snug text-white transition group-hover:text-[#BFC4CA]">
            {vehicle.name}
          </h3>
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-white/55">
          <span className="inline-flex items-center gap-1.5"><Gauge className="h-3.5 w-3.5" />{formatMileage(vehicle.mileageKm)}</span>
          <span className="inline-flex items-center gap-1.5"><Fuel className="h-3.5 w-3.5" />{vehicle.fuelType}</span>
          <span className="inline-flex items-center gap-1.5"><Cog className="h-3.5 w-3.5" />{vehicle.transmission}</span>
        </div>

        <div className="mt-3 flex items-center gap-2 text-[10px] tracking-[0.15em]">
          <span className="border border-white/15 px-2 py-1 text-white/70">{conditionLabel(vehicle.condition).toUpperCase()}</span>
          {vehicle.exteriorColor && (
            <span className="border border-white/15 px-2 py-1 text-white/70">{vehicle.exteriorColor.toUpperCase()}</span>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-4">
          <div>
            <p className="text-[9px] tracking-[0.25em] text-white/40">PRICE (USD)</p>
            <p className="mt-1 text-[22px] font-bold tracking-tight text-white">{formatUSD(vehicle.priceUsd)}</p>
            {vehicle.samplePrice && <p className="text-[9px] tracking-[0.15em] text-white/35">SAMPLE PRICE</p>}
          </div>
          <Link
            href={`/vehicles/${vehicle.slug}`}
            className="btn-ghost-line inline-flex items-center gap-1.5 border border-white/40 px-4 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white"
          >
            DETAILS <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
