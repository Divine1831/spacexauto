"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";

export default function VehicleGallery({ images, name }: { images: string[]; name: string }) {
  const pics = images.length > 0 ? images : ["/images/hero-rocket.jpg"];
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const prev = () => setActive((a) => (a - 1 + pics.length) % pics.length);
  const next = () => setActive((a) => (a + 1) % pics.length);

  return (
    <>
      <div className="relative aspect-[16/10] overflow-hidden border border-white/10 bg-black">
        <Image
          src={pics[active]}
          alt={name}
          fill
          sizes="(max-width: 1024px) 100vw, 60vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        {pics.length > 1 && (
          <>
            <button onClick={prev} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/90">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button onClick={next} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/90">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <span className="bg-black/70 px-3 py-1.5 text-[11px] tracking-[0.2em] text-white backdrop-blur">
            {active + 1} / {pics.length} PHOTOS
          </span>
        </div>
        <button onClick={() => setLightbox(true)} aria-label="Enlarge photo" className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/90">
          <Expand className="h-4 w-4" />
        </button>
      </div>

      {pics.length > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-3">
          {pics.slice(0, 6).map((p, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1}`}
              className={`relative aspect-[16/10] overflow-hidden border transition ${
                i === active ? "border-white" : "border-white/10 opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={p} alt={`${name} photo ${i + 1}`} fill sizes="20vw" className="object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-4" onClick={() => setLightbox(false)}>
          <button aria-label="Close" className="absolute right-5 top-5 border border-white/30 px-4 py-2 text-xs tracking-[0.25em] text-white hover:bg-white hover:text-black">
            CLOSE
          </button>
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={pics[active]} alt={name} fill sizes="90vw" className="object-contain" />
            {pics.length > 1 && (
              <>
                <button onClick={prev} aria-label="Previous photo" className="absolute left-0 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/25">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button onClick={next} aria-label="Next photo" className="absolute right-0 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/25">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
