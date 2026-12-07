"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import PageHero from "@/components/PageHero";
import VehicleCard from "@/components/VehicleCard";
import { getWishlist } from "@/lib/lists";
import type { Vehicle } from "@/db/schema";

export default function WishlistPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const slugs = getWishlist();
    if (slugs.length === 0) {
      setVehicles([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles?slugs=${slugs.join(",")}&limit=40`);
      const data = await res.json();
      setVehicles(data.vehicles || []);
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

  return (
    <>
      <PageHero
        kicker="WISHLIST"
        title="SAVED VEHICLES."
        subtitle="Your shortlist, saved on this device. Enquire or book a viewing whenever you are ready."
        objectPosition="center 70%"
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-10 md:px-10">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse border border-white/10 bg-white/5" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="border border-dashed border-white/20 bg-[#0b0b0b] p-12 text-center">
            <Heart className="mx-auto h-10 w-10 text-white/30" strokeWidth={1.5} />
            <p className="font-display mt-5 text-lg tracking-[0.15em] text-white">YOUR WISHLIST IS EMPTY</p>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
              Tap the heart icon on any vehicle to save it here for later.
            </p>
            <Link href="/showroom" className="mt-6 inline-block bg-white px-8 py-3.5 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85">
              BROWSE SHOWROOM
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-xs tracking-[0.2em] text-white/50">{vehicles.length} SAVED VEHICLE{vehicles.length === 1 ? "" : "S"}</p>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {vehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}
