"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { OWNERSHIP_PLANS } from "@/lib/site";

const field =
  "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";
const label = "mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50";

export default function FinancingForm() {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/financing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          vehicleName: fd.get("vehicleName"),
          vehiclePriceUsd: Number(fd.get("vehiclePriceUsd")) || null,
          depositUsd: Number(fd.get("depositUsd")) || null,
          termMonths: Number(fd.get("termMonths")) || null,
          interestRate: Number(fd.get("interestRate")) || null,
          employment: fd.get("employment"),
          plan: fd.get("plan"),
          message: fd.get("message"),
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

  if (done) {
    return (
      <div className="flex items-start gap-3 border border-emerald-400/30 bg-emerald-400/10 p-6">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" />
        <div>
          <p className="font-semibold text-emerald-100">Application received.</p>
          <p className="mt-1 text-sm text-emerald-100/80">
            A financing advisor will contact you to verify details and confirm terms. Estimates are not an offer of credit — final terms depend on an approved agreement.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label className="block"><span className={label}>FULL NAME *</span><input name="name" required className={field} placeholder="Your name" maxLength={120} /></label>
      <label className="block"><span className={label}>PHONE / WHATSAPP *</span><input name="phone" required className={field} placeholder="Include your country code" maxLength={60} /></label>
      <label className="block"><span className={label}>EMAIL</span><input name="email" type="email" className={field} placeholder="you@example.com" maxLength={160} /></label>
      <label className="block"><span className={label}>EMPLOYMENT / BUSINESS</span><input name="employment" className={field} placeholder="e.g. Employed, Business owner" maxLength={160} /></label>
      <label className="block sm:col-span-2"><span className={label}>VEHICLE OF INTEREST</span><input name="vehicleName" className={field} placeholder="e.g. Tesla Model Y 2023" maxLength={160} /></label>
      <label className="block">
        <span className={label}>PLAN</span>
        <select name="plan" className={field} defaultValue="flexible-financing">
          {OWNERSHIP_PLANS.map((p) => (
            <option key={p.key} value={p.key}>{p.title}</option>
          ))}
        </select>
      </label>
      <label className="block"><span className={label}>VEHICLE PRICE (USD $)</span><input name="vehiclePriceUsd" type="number" min={0} className={field} placeholder="75000" /></label>
      <label className="block"><span className={label}>AVAILABLE DEPOSIT (USD $)</span><input name="depositUsd" type="number" min={0} className={field} placeholder="15000" /></label>
      <label className="block">
        <span className={label}>PREFERRED TERM</span>
        <select name="termMonths" className={field} defaultValue="24">
          {[6, 12, 18, 24, 30, 36, 42, 48].map((m) => (
            <option key={m} value={m}>{m} months</option>
          ))}
        </select>
      </label>
      <label className="block sm:col-span-2"><span className={label}>ADDITIONAL INFORMATION</span><textarea name="message" rows={4} className={field} placeholder="Income source, timeline, preferred contact method…" maxLength={2000} /></label>
      {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      <button disabled={sending} className="inline-flex items-center justify-center gap-2 bg-white px-6 py-4 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85 disabled:opacity-60 sm:col-span-2">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {sending ? "SUBMITTING…" : "SUBMIT APPLICATION"}
      </button>
      <p className="text-[11px] leading-relaxed text-white/40 sm:col-span-2">
        By submitting, you agree to be contacted about financing options. All figures are estimates.
        Final terms depend on verification and an approved written agreement.
      </p>
    </form>
  );
}
