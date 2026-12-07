"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, ClipboardCheck, Banknote, Handshake } from "lucide-react";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

const field =
  "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";
const label = "mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50";

export default function SellPage() {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/sell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          manufacturer: fd.get("manufacturer"),
          model: fd.get("model"),
          year: Number(fd.get("year")) || null,
          mileageKm: Number(fd.get("mileageKm")) || null,
          condition: fd.get("condition"),
          priceExpectationUsd: Number(fd.get("priceExpectationUsd")) || null,
          description: fd.get("description"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHero
        kicker="SELL YOUR VEHICLE"
        title="UPGRADE YOUR FLEET."
        subtitle="Tell us about your car, motorcycle or truck. We inspect, verify papers and make a firm USD offer — fast."
        objectPosition="center 35%"
      />
      <section className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ClipboardCheck, t: "1 — Tell us", d: "Submit your vehicle details below with your expected price in USD." },
            { icon: Banknote, t: "2 — Get valued", d: "We inspect the vehicle and verify documents, then make a firm offer." },
            { icon: Handshake, t: "3 — Get paid", d: "Accept the offer and receive payment with clean, documented handover." },
          ].map((s, i) => (
            <Reveal key={s.t} delay={i as 0 | 1 | 2} className="border border-white/10 bg-[#0b0b0b] p-7">
              <s.icon className="h-6 w-6 text-white" strokeWidth={1.5} />
              <h3 className="font-display mt-4 text-[12px] tracking-[0.15em] text-white">{s.t.toUpperCase()}</h3>
              <p className="mt-2 text-sm text-white/55">{s.d}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Reveal className="border border-white/12 bg-[#0c0c0c] p-6 md:p-8">
            <h2 className="font-display text-sm tracking-[0.25em] text-white">SUBMIT YOUR VEHICLE</h2>
            <p className="mb-6 mt-2 text-sm text-white/55">All valuations are discussed in USD ($).</p>
            {done ? (
              <div className="flex items-start gap-3 border border-emerald-400/30 bg-emerald-400/10 p-6">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" />
                <div>
                  <p className="font-semibold text-emerald-100">Submission received.</p>
                  <p className="mt-1 text-sm text-emerald-100/80">Our acquisitions team will contact you to schedule an inspection and valuation.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <label className="block"><span className={label}>FULL NAME *</span><input name="name" required className={field} maxLength={120} /></label>
                <label className="block"><span className={label}>PHONE / WHATSAPP *</span><input name="phone" required className={field} maxLength={60} /></label>
                <label className="block"><span className={label}>EMAIL</span><input name="email" type="email" className={field} maxLength={160} /></label>
                <label className="block"><span className={label}>CONDITION</span>
                  <select name="condition" className={field} defaultValue="used">
                    <option value="new">Brand New</option>
                    <option value="foreign-used">Foreign Used</option>
                    <option value="used">Locally Used</option>
                    <option value="certified">Certified</option>
                  </select>
                </label>
                <label className="block"><span className={label}>MANUFACTURER *</span><input name="manufacturer" required className={field} placeholder="e.g. Lexus" maxLength={120} /></label>
                <label className="block"><span className={label}>MODEL *</span><input name="model" required className={field} placeholder="e.g. RX 350" maxLength={120} /></label>
                <label className="block"><span className={label}>YEAR</span><input name="year" type="number" min={1980} max={2027} className={field} placeholder="2020" /></label>
                <label className="block"><span className={label}>MILEAGE (KM)</span><input name="mileageKm" type="number" min={0} className={field} placeholder="45000" /></label>
                <label className="block sm:col-span-2"><span className={label}>EXPECTED PRICE (USD $)</span><input name="priceExpectationUsd" type="number" min={0} className={field} placeholder="35000" /></label>
                <label className="block sm:col-span-2"><span className={label}>VEHICLE DETAILS</span><textarea name="description" rows={5} className={field} placeholder="Colour, service history, accident history, custom duty status, anything we should know…" maxLength={3000} /></label>
                {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
                <button disabled={sending} className="inline-flex items-center justify-center gap-2 bg-white px-6 py-4 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85 disabled:opacity-60 sm:col-span-2">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sending ? "SUBMITTING…" : "REQUEST VALUATION"}
                </button>
              </form>
            )}
          </Reveal>
          <div className="flex flex-col gap-4">
            <Reveal delay={1} className="border border-white/10 bg-[#0b0b0b] p-7">
              <h3 className="font-display text-[12px] tracking-[0.15em] text-white">WHAT WE LOOK FOR</h3>
              <ul className="mt-4 space-y-3 text-sm text-white/60">
                {["Clean ownership and customs documentation", "Accident-free or professionally repaired body", "Sound engine, gearbox and electronics", "Realistic USD price expectations"].map((t) => (
                  <li key={t} className="flex items-start gap-3"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-white/70" /> {t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={2} className="relative flex-1 overflow-hidden border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero-rocket.jpg" onError={(e) => { const el = e.currentTarget; el.onerror = null; el.src = "https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"; }} alt="" className="absolute inset-0 h-full w-full object-cover object-top" loading="lazy" />
              <div className="absolute inset-0 bg-black/65" />
              <div className="relative p-7">
                <h3 className="font-display text-[12px] tracking-[0.15em] text-white">PART-EXCHANGE WELCOME</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">Trading up to a SPACEX vehicle? Mention the stock you want in your submission and we will structure a part-exchange valuation.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
