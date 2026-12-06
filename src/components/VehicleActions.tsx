"use client";

import { useEffect, useState } from "react";
import { Heart, GitCompareArrows } from "lucide-react";
import { isWishlisted, toggleWishlist, isCompared, toggleCompare } from "@/lib/lists";

export default function VehicleActions({ slug }: { slug: string }) {
  const [wished, setWished] = useState(false);
  const [compared, setCompared] = useState(false);

  useEffect(() => {
    setWished(isWishlisted(slug));
    setCompared(isCompared(slug));
  }, [slug]);

  return (
    <div className="flex gap-3">
      <button
        onClick={() => setWished(toggleWishlist(slug))}
        className={`inline-flex flex-1 items-center justify-center gap-2 border px-4 py-3 text-[11px] font-semibold tracking-[0.2em] transition ${
          wished ? "border-white bg-white text-black" : "border-white/25 text-white hover:border-white"
        }`}
      >
        <Heart className={`h-4 w-4 ${wished ? "fill-black" : ""}`} />
        {wished ? "SAVED" : "WISHLIST"}
      </button>
      <button
        onClick={() => setCompared(toggleCompare(slug))}
        className={`inline-flex flex-1 items-center justify-center gap-2 border px-4 py-3 text-[11px] font-semibold tracking-[0.2em] transition ${
          compared ? "border-white bg-white text-black" : "border-white/25 text-white hover:border-white"
        }`}
      >
        <GitCompareArrows className="h-4 w-4" />
        {compared ? "IN COMPARE" : "COMPARE"}
      </button>
    </div>
  );
}
