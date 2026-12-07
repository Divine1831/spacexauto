"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscription failed");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <p className="flex items-center gap-2 text-sm text-emerald-200">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        You are subscribed. Welcome to SPACEX.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={compact ? "flex gap-2" : "flex flex-col gap-3 sm:flex-row"}>
      <input
        name="email"
        type="email"
        required
        maxLength={160}
        placeholder="Email address"
        aria-label="Email address"
        className="w-full border border-white/20 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60"
      />
      <button
        disabled={sending}
        className="inline-flex shrink-0 items-center justify-center gap-2 bg-white px-6 py-3 text-[11px] font-bold tracking-[0.22em] text-black transition hover:bg-white/85 disabled:opacity-60"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        {sending ? "JOINING…" : "SUBSCRIBE"}
      </button>
      {error && !compact && <p className="text-sm text-red-400">{error}</p>}
      {error && compact && <span className="sr-only" role="alert">{error}</span>}
    </form>
  );
}
