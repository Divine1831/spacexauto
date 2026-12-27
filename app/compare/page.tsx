"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ArrowUpRight, GitCompareArrows } from "lucide-react";
import PageHero from "@/components/PageHero";
import { formatUSD, formatMileage, financeEstimate } from "@/lib/format";
import { categoryLabel, conditionLabel, availabilityLabel } from "@/lib/site";
import { getCompare, toggleCompare, clearCompare } from "@/lib/lists";
import type { Vehicle } from "@/db/schema";

export default function ComparePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const slugs = getCompare();
    if (slugs.length === 0) {
      setVehicles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles?slugs=${slugs.join(",")}&limit=10`);
      const data = await res.json();
      const ordered = slugs
        .map((s) => (data.vehicles || []).find((v: Vehicle) => v.slug === s))
        .filter(Boolean);
      setVehicles(ordered);
    } catch {
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("spacex:lists", load);
    return () => window.removeEventListener("spacex:lists", load);
  }, [load]);

  const spec = (v: Vehicle, key: string): string => {
    const s = (v.specifications as Record<string, string>) ?? {};
    return s[key] || "Not provided";
  };
  const rows: { label: string; get: (v: Vehicle) => string }[] = [
    { label: "PRICE (USD)", get: (v) => v.samplePrice || v.priceType === "quote" ? "Request a quote" : formatUSD(v.priceUsd) },
    { label: "EST. MONTHLY", get: (v) => v.samplePrice || v.priceType === "quote" ? "Confirm vehicle price first" : `${formatUSD(financeEstimate(v.priceUsd, Math.round(v.priceUsd * 0.2), 24, 12).monthly)} /mo` },
    { label: "MANUFACTURER", get: (v) => v.manufacturer },
    { label: "YEAR", get: (v) => String(v.year) },
    { label: "TRIM", get: (v) => v.trim || "Not provided" },
    { label: "CATEGORY", get: (v) => categoryLabel(v.category) },
    { label: "CONDITION", get: (v) => conditionLabel(v.condition) },
    { label: "ENGINE", get: (v) => spec(v, "Engine") },
    { label: "POWER", get: (v) => spec(v, "Power") },
    { label: "TORQUE", get: (v) => spec(v, "Torque") },
    { label: "RANGE (EV)", get: (v) => spec(v, "Range") },
    { label: "TRANSMISSION", get: (v) => v.transmission || "Not provided" },
    { label: "FUEL", get: (v) => v.fuelType || "Not provided" },
    { label: "MILEAGE", get: (v) => formatMileage(v.mileageKm) },
    { label: "SEATS", get: (v) => (v.seats ? String(v.seats) : spec(v, "Seats")) },
    { label: "DIMENSIONS", get: (v) => spec(v, "Dimensions") },
    { label: "SAFETY", get: (v) => spec(v, "Safety") },
    { label: "BODY", get: (v) => v.bodyType || "Not provided" },
    { label: "EXTERIOR", get: (v) => v.exteriorColor || "Not provided" },
    { label: "AVAILABILITY", get: (v) => availabilityLabel(v.availability) },
    { label: "LOCATION", get: (v) => v.location || "Not provided" },
  ];

  return (
    <>
      <PageHero
        kicker="COMPARE VEHICLES"
        title="SIDE BY SIDE."
        subtitle="Compare up to four vehicles across price, specs and financing estimates. All prices in USD."
        objectPosition="center 55%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse border border-white/10 bg-white/5" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="border border-dashed border-white/20 bg-[#0b0b0b] p-12 text-center">
            <GitCompareArrows className="mx-auto h-10 w-10 text-white/30" strokeWidth={1.5} />
            <p className="font-display mt-5 text-lg tracking-[0.15em] text-white">NOTHING TO COMPARE YET</p>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
              Tap the compare icon on any vehicle card to add it here — up to four at a time.
            </p>
            <Link href="/showroom" className="mt-6 inline-block bg-white px-8 py-3.5 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85">
              BROWSE SHOWROOM
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs tracking-[0.2em] text-white/50">{vehicles.length} OF 4 SLOTS USED</p>
              <button onClick={() => { clearCompare(); load(); }} className="text-[11px] font-semibold tracking-[0.2em] text-white/50 underline-offset-4 hover:text-white hover:underline">
                CLEAR ALL
              </button>
            </div>
            <div className="overflow-x-auto border border-white/12">
              <table className="w-full min-w-[720px] border-collapse bg-[#0b0b0b]">
                <thead>
                  <tr>
                    <th className="w-40 border-b border-white/10 p-4 text-left align-bottom" />
                    {vehicles.map((v) => {
                      const imgs = (v.images as string[]) ?? [];
                      return (
                        <th key={v.id} className="min-w-[220px] border-b border-l border-white/10 p-4 text-left align-top">
                          <button
                            onClick={() => { toggleCompare(v.slug); load(); }}
                            aria-label={`Remove ${v.name}`}
                            className="mb-2 inline-flex items-center gap-1 text-[10px] tracking-[0.2em] text-white/45 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" /> REMOVE
                          </button>
                          <Link href={`/vehicles/${v.slug}`} className="group block">
                            <span className="relative block aspect-[16/10] overflow-hidden">
                              <Image src={imgs[0] || "/images/hero-rocket.jpg"} alt={v.name} fill sizes="300px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                            </span>
                            <span className="mt-3 block text-[10px] tracking-[0.25em] text-white/45">{v.manufacturer.toUpperCase()} · {v.year}</span>
                            <span className="font-display mt-1 block text-[13px] leading-snug text-white group-hover:underline">{v.name}</span>
                          </Link>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={r.label} className={ri % 2 === 0 ? "bg-white/[0.02]" : ""}>
                      <td className="border-b border-white/10 p-4 text-[10px] font-semibold tracking-[0.2em] text-white/45">{r.label}</td>
                      {vehicles.map((v) => (
                        <td key={v.id} className={`border-b border-l border-white/10 p-4 text-sm ${r.label === "PRICE (USD)" ? "font-bold text-white" : "text-white/75"}`}>
                          {r.get(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="p-4" />
                    {vehicles.map((v) => (
                      <td key={v.id} className="border-l border-white/10 p-4">
                        <Link href={`/vehicles/${v.slug}`} className="btn-ghost-line inline-flex w-full items-center justify-center gap-2 border border-white/40 px-4 py-3 text-[10px] font-bold tracking-[0.2em] text-white">
                          VIEW DETAILS <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}
