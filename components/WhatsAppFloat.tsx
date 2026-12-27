"use client";

import { CONTACT_LINK } from "@/lib/site";
import { Mail } from "lucide-react";

export default function WhatsAppFloat() {
  return (
    <a
      href={CONTACT_LINK}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Email SPACEX Auto"
      className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-black shadow-[0_12px_35px_rgba(0,0,0,0.45)] transition-transform hover:scale-110"
    >
      <Mail className="h-6 w-6 text-white" aria-hidden="true" />
      <span className="pointer-events-none absolute right-[70px] whitespace-nowrap rounded-full border border-white/15 bg-black/90 px-4 py-2 text-[11px] tracking-[0.15em] text-white opacity-0 transition-all group-hover:opacity-100">
        EMAIL US
      </span>
    </a>
  );
}
