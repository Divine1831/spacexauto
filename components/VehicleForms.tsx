"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, MessageSquare, CalendarCheck } from "lucide-react";
import type { Vehicle } from "@/db/schema";

const field =
  "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";

function SuccessNote({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 border border-emerald-400/30 bg-emerald-400/10 p-4">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
      <p className="text-sm text-emerald-100">{text}</p>
    </div>
  );
}

export function EnquiryForm({ vehicle }: { vehicle: Vehicle }) {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          vehicleSlug: vehicle.slug,
          vehicleName: `${vehicle.manufacturer} ${vehicle.name}`,
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          message: fd.get("message"),
          type: "vehicle-enquiry",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setDone(true);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  if (done) return <SuccessNote text="Enquiry received. A SPACEX advisor will contact you shortly — usually within minutes during showroom hours." />;

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <input name="name" required placeholder="Full name *" className={field} maxLength={120} />
      <input name="phone" required placeholder="Phone / WhatsApp *" className={field} maxLength={60} />
      <input name="email" type="email" placeholder="Email (optional)" className={`${field} sm:col-span-2`} maxLength={160} />
      <textarea name="message" rows={4} placeholder={`I am interested in the ${vehicle.manufacturer} ${vehicle.name} (${vehicle.year}). Please share availability, inspection report and delivery options.`} className={`${field} sm:col-span-2`} maxLength={2000} />
      {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      <button disabled={sending} className="inline-flex items-center justify-center gap-2 bg-white px-6 py-3.5 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85 disabled:opacity-60 sm:col-span-2">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
        {sending ? "SENDING…" : "SEND ENQUIRY"}
      </button>
    </form>
  );
}

export function ViewingForm({ vehicle }: { vehicle: Vehicle }) {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/viewings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          vehicleSlug: vehicle.slug,
          vehicleName: `${vehicle.manufacturer} ${vehicle.name}`,
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          date: fd.get("date"),
          time: fd.get("time"),
          message: fd.get("message"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setDone(true);
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  if (done) return <SuccessNote text="Viewing request received. We will confirm your appointment by phone/WhatsApp shortly." />;

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <input name="name" required placeholder="Full name *" className={field} maxLength={120} />
      <input name="phone" required placeholder="Phone / WhatsApp *" className={field} maxLength={60} />
      <input name="date" type="date" required className={field} aria-label="Preferred date" />
      <input name="time" type="time" className={field} aria-label="Preferred time" />
      <input name="email" type="email" placeholder="Email (optional)" className={`${field} sm:col-span-2`} maxLength={160} />
      <textarea name="message" rows={3} placeholder="Notes for your visit (optional)" className={`${field} sm:col-span-2`} maxLength={2000} />
      {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      <button disabled={sending} className="btn-ghost-line inline-flex items-center justify-center gap-2 border border-white/50 px-6 py-3.5 text-[11px] font-bold tracking-[0.25em] text-white disabled:opacity-60 sm:col-span-2">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}
        {sending ? "BOOKING…" : "REQUEST A VIEWING"}
      </button>
    </form>
  );
}

export function VehicleFormsTabs({ vehicle }: { vehicle: Vehicle }) {
  const [tab, setTab] = useState<"enquiry" | "viewing">("enquiry");
  return (
    <div className="border border-white/12 bg-[#0c0c0c] p-5 md:p-8">
      <div className="mb-6 grid grid-cols-2 gap-px border border-white/15 bg-white/10">
        {(["enquiry", "viewing"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`py-3.5 text-[11px] font-bold tracking-[0.25em] transition ${
              tab === t ? "bg-white text-black" : "bg-[#0c0c0c] text-white/60 hover:text-white"
            }`}
          >
            {t === "enquiry" ? "ENQUIRE" : "BOOK VIEWING"}
          </button>
        ))}
      </div>
      {tab === "enquiry" ? <EnquiryForm vehicle={vehicle} /> : <ViewingForm vehicle={vehicle} />}
    </div>
  );
}
