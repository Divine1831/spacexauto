"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

const field =
  "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";

export default function ContactForm() {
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
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          message: `[${fd.get("subject")}] ${fd.get("message")}`,
          type: "general",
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

  if (done) {
    return (
      <div className="flex items-start gap-3 border border-emerald-400/30 bg-emerald-400/10 p-6">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" />
        <div>
          <p className="font-semibold text-emerald-100">Message sent.</p>
          <p className="mt-1 text-sm text-emerald-100/80">Our team will respond shortly — usually within minutes during showroom hours.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <input name="name" required placeholder="Full name *" className={field} maxLength={120} />
      <input name="phone" required placeholder="Phone / WhatsApp *" className={field} maxLength={60} />
      <input name="email" type="email" placeholder="Email" className={field} maxLength={160} />
      <select name="subject" className={field} defaultValue="General enquiry" aria-label="Subject">
        {["General enquiry", "Vehicle availability", "Financing", "Fleet / Business", "Sell your vehicle", "After-sales support"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <textarea name="message" required rows={5} placeholder="How can we help? *" className={`${field} sm:col-span-2`} maxLength={2000} />
      {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      <button disabled={sending} className="inline-flex items-center justify-center gap-2 bg-white px-6 py-4 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85 disabled:opacity-60 sm:col-span-2">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {sending ? "SENDING…" : "SEND MESSAGE"}
      </button>
    </form>
  );
}
