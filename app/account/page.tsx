"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, LogOut, User, Heart, GitCompareArrows, FileText, CalendarCheck, Banknote, Save } from "lucide-react";
import PageHero from "@/components/PageHero";
import VehicleCard from "@/components/VehicleCard";
import SpaceXLogo from "@/components/SpaceXLogo";
import { timeAgo } from "@/lib/format";
import { getWishlist } from "@/lib/lists";
import type { Vehicle } from "@/db/schema";

const field =
  "w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";
const label = "mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50";

type Customer = { id: number; name: string; email: string; phone?: string | null };

export default function AccountPage() {
  const [status, setStatus] = useState<"checking" | "in" | "out">("checking");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState<{ enquiries: any[]; viewings: any[]; financing: any[] } | null>(null);
  const [saved, setSaved] = useState<Vehicle[]>([]);
  const [profileMsg, setProfileMsg] = useState("");

  const check = useCallback(async () => {
    try {
      const res = await fetch("/api/account/me");
      if (res.ok) {
        const data = await res.json();
        setCustomer(data.customer);
        setStatus("in");
        return;
      }
    } catch {
      /* ignore */
    }
    setStatus("out");
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/account/requests");
      if (res.ok) setRequests(await res.json());
    } catch {
      /* ignore */
    }
    const slugs = getWishlist();
    if (slugs.length > 0) {
      try {
        const r = await fetch(`/api/vehicles?slugs=${slugs.join(",")}&limit=24`);
        const d = await r.json();
        setSaved(d.vehicles || []);
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    if (status === "in") loadData();
  }, [status, loadData]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const payload =
      mode === "login"
        ? { email: fd.get("email"), password: fd.get("password") }
        : { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"), password: fd.get("password") };
    try {
      const res = await fetch(`/api/account/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setCustomer(data.customer);
      setStatus("in");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/account/logout", { method: "POST" });
    setCustomer(null);
    setStatus("out");
    setRequests(null);
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProfileMsg("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/account/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), phone: fd.get("phone") }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setCustomer(data.customer);
      setProfileMsg("Profile updated.");
    } catch {
      setProfileMsg("Update failed.");
    }
  }

  return (
    <>
      <PageHero
        kicker="CUSTOMER ACCOUNT"
        title="MY ACCOUNT."
        subtitle="Sign in to track enquiries, viewings and financing requests — and keep your saved vehicles in one place."
        objectPosition="center 60%"
      />
      <section className="mx-auto max-w-[1100px] px-5 pb-24 pt-10 md:px-8">
        {status === "checking" && (
          <div className="grid place-items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-white/50" />
          </div>
        )}

        {status === "out" && (
          <div className="mx-auto max-w-md border border-white/15 bg-[#0c0c0c] p-7 md:p-9">
            <SpaceXLogo className="h-6 w-auto text-white" />
            <div className="mb-6 mt-6 grid grid-cols-2 gap-px border border-white/15 bg-white/10">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                  className={`py-3 text-[11px] font-bold tracking-[0.25em] transition ${
                    mode === m ? "bg-white text-black" : "bg-[#0c0c0c] text-white/60 hover:text-white"
                  }`}
                >
                  {m === "login" ? "SIGN IN" : "REGISTER"}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="grid gap-4">
              {mode === "register" && (
                <>
                  <label className="block"><span className={label}>FULL NAME *</span><input name="name" required className={field} maxLength={120} /></label>
                  <label className="block"><span className={label}>PHONE / WHATSAPP</span><input name="phone" className={field} maxLength={60} /></label>
                </>
              )}
              <label className="block"><span className={label}>EMAIL *</span><input name="email" type="email" required className={field} maxLength={160} /></label>
              <label className="block"><span className={label}>PASSWORD *</span><input name="password" type="password" required minLength={6} className={field} /></label>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 bg-white px-6 py-3.5 text-[11px] font-bold tracking-[0.25em] text-black transition hover:bg-white/85 disabled:opacity-60">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? "PLEASE WAIT…" : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
              </button>
              <p className="text-center text-[11px] text-white/40">
                Use the same email on enquiry forms to link requests to your account.
              </p>
            </form>
          </div>
        )}

        {status === "in" && customer && (
          <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
            {/* Profile */}
            <div className="h-fit border border-white/12 bg-[#0c0c0c] p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                  <User className="h-5 w-5 text-white" />
                </span>
                <button onClick={logout} className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-white/50 hover:text-white">
                  <LogOut className="h-3.5 w-3.5" /> SIGN OUT
                </button>
              </div>
              <p className="mt-4 text-lg font-semibold text-white">{customer.name}</p>
              <p className="text-sm text-white/55">{customer.email}</p>
              <form onSubmit={saveProfile} className="mt-5 grid gap-3 border-t border-white/10 pt-5">
                <label className="block"><span className={label}>NAME</span><input name="name" defaultValue={customer.name} className={field} /></label>
                <label className="block"><span className={label}>PHONE</span><input name="phone" defaultValue={customer.phone || ""} className={field} /></label>
                {profileMsg && <p className="text-xs text-emerald-300">{profileMsg}</p>}
                <button className="inline-flex items-center justify-center gap-2 border border-white/40 px-4 py-2.5 text-[11px] font-bold tracking-[0.2em] text-white transition hover:border-white">
                  <Save className="h-3.5 w-3.5" /> SAVE CHANGES
                </button>
              </form>
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-5">
                <Link href="/wishlist" className="inline-flex items-center justify-center gap-1.5 border border-white/15 px-3 py-2.5 text-[10px] font-bold tracking-[0.15em] text-white/75 hover:border-white hover:text-white">
                  <Heart className="h-3.5 w-3.5" /> WISHLIST
                </Link>
                <Link href="/compare" className="inline-flex items-center justify-center gap-1.5 border border-white/15 px-3 py-2.5 text-[10px] font-bold tracking-[0.15em] text-white/75 hover:border-white hover:text-white">
                  <GitCompareArrows className="h-3.5 w-3.5" /> COMPARE
                </Link>
              </div>
            </div>

            {/* Requests */}
            <div className="space-y-6">
              <RequestGroup
                icon={<FileText className="h-4 w-4" />}
                title="MY ENQUIRIES"
                items={requests?.enquiries || []}
                empty="No enquiries yet. Enquire on any vehicle using your account email."
                render={(r: any) => (
                  <>
                    <p className="text-sm font-medium text-white">{r.vehicleName || r.type}</p>
                    <p className="mt-0.5 truncate text-xs text-white/50">{r.message || "—"} · {timeAgo(r.createdAt)}</p>
                  </>
                )}
              />
              <RequestGroup
                icon={<CalendarCheck className="h-4 w-4" />}
                title="MY VIEWINGS"
                items={requests?.viewings || []}
                empty="No viewing requests yet."
                render={(r: any) => (
                  <>
                    <p className="text-sm font-medium text-white">{r.vehicleName || "General viewing"}</p>
                    <p className="mt-0.5 text-xs text-white/50">{r.date || "—"} {r.time || ""} · {timeAgo(r.createdAt)}</p>
                  </>
                )}
              />
              <RequestGroup
                icon={<Banknote className="h-4 w-4" />}
                title="FINANCING REQUESTS"
                items={requests?.financing || []}
                empty="No financing applications yet."
                render={(r: any) => (
                  <>
                    <p className="text-sm font-medium text-white">{r.vehicleName || r.plan}</p>
                    <p className="mt-0.5 text-xs text-white/50">{r.plan} · {timeAgo(r.createdAt)}</p>
                  </>
                )}
              />

              {saved.length > 0 && (
                <div>
                  <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-white/50">
                    <Heart className="h-4 w-4" /> SAVED ON THIS DEVICE
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {saved.slice(0, 4).map((v) => (
                      <VehicleCard key={v.id} vehicle={v} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function RequestGroup({
  icon, title, items, empty, render,
}: {
  icon: React.ReactNode;
  title: string;
  items: any[];
  empty: string;
  render: (r: any) => React.ReactNode;
}) {
  return (
    <div className="border border-white/10 bg-[#0b0b0b] p-5 md:p-6">
      <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.3em] text-white/50">
        {icon} {title} · {items.length}
      </p>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-white/40">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((r: any) => (
            <li key={r.id} className="flex items-start justify-between gap-4 border-b border-white/5 pb-3 last:border-0 last:pb-0">
              <div className="min-w-0">{render(r)}</div>
              <span className="shrink-0 border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-white/65">
                {r.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
