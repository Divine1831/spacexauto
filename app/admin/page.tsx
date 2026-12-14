"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, Car, MessagesSquare, CalendarCheck, Banknote, Handshake,
  LogOut, Plus, Pencil, Trash2, Search, X, Loader2, Eye, TrendingUp, Lock, Database, Users, Upload,
} from "lucide-react";
import { formatUSD, timeAgo } from "@/lib/format";
import { CATEGORIES, CONDITIONS, AVAILABILITY, PRICE_TYPES } from "@/lib/site";
import { catalogueManufacturers, catalogueModels } from "@/lib/catalogue";
import SpaceXLogo from "@/components/SpaceXLogo";
import type { Vehicle } from "@/db/schema";

const field =
  "w-full border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60";
const label = "mb-1 block text-[10px] font-semibold tracking-[0.2em] text-white/50";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-white px-5 py-2.5 text-[11px] font-bold tracking-[0.2em] text-black transition hover:bg-white/85 disabled:opacity-60";
const btnGhost =
  "inline-flex items-center justify-center gap-2 border border-white/30 px-5 py-2.5 text-[11px] font-bold tracking-[0.2em] text-white transition hover:border-white disabled:opacity-60";

type Tab = "overview" | "vehicles" | "enquiries" | "viewings" | "sell" | "financing" | "users";

const TABS: { key: Tab; label: string; icon: typeof Car }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "vehicles", label: "Vehicles", icon: Car },
  { key: "enquiries", label: "Enquiries", icon: MessagesSquare },
  { key: "viewings", label: "Viewings", icon: CalendarCheck },
  { key: "sell", label: "Sell Requests", icon: Handshake },
  { key: "financing", label: "Financing", icon: Banknote },
  { key: "users", label: "Users", icon: Users },
];

const EMPTY_VEHICLE: Record<string, string> = {
  slug: "", name: "", manufacturer: "", model: "", year: String(new Date().getFullYear()),
  trim: "", category: "luxury", subcategory: "", condition: "foreign-used", priceUsd: "",
  originalPriceUsd: "", priceType: "fixed",
  mileageKm: "", transmission: "Automatic", fuelType: "Petrol", bodyType: "",
  exteriorColor: "", interiorColor: "", seats: "", doors: "", vin: "", countryOfOrigin: "",
  description: "", images: "", features: "",
  specifications: "", availability: "in-stock", location: "Lagos, Nigeria",
};

function vehicleToForm(v: Vehicle): Record<string, string> {
  return {
    slug: v.slug,
    name: v.name,
    manufacturer: v.manufacturer,
    model: v.model,
    year: String(v.year),
    trim: v.trim || "",
    category: v.category,
    subcategory: v.subcategory || "",
    condition: v.condition,
    priceUsd: String(v.priceUsd),
    originalPriceUsd: v.originalPriceUsd ? String(v.originalPriceUsd) : "",
    priceType: v.priceType || "fixed",
    mileageKm: v.mileageKm !== null && v.mileageKm !== undefined ? String(v.mileageKm) : "",
    transmission: v.transmission || "Automatic",
    fuelType: v.fuelType || "Petrol",
    bodyType: v.bodyType || "",
    exteriorColor: v.exteriorColor || "",
    interiorColor: v.interiorColor || "",
    seats: v.seats ? String(v.seats) : "",
    doors: v.doors ? String(v.doors) : "",
    vin: v.vin || "",
    countryOfOrigin: v.countryOfOrigin || "",
    description: v.description || "",
    images: ((v.images as string[]) || []).join("\n"),
    features: ((v.features as string[]) || []).join("\n"),
    specifications: Object.entries((v.specifications as Record<string, string>) || {}).map(([k, val]) => `${k}: ${val}`).join("\n"),
    availability: v.availability,
    location: v.location || "Lagos, Nigeria",
  };
}

function formToPayload(f: Record<string, string>, extras: { featured: boolean; newArrival: boolean; dutyCleared: boolean; negotiable: boolean; samplePrice: boolean }) {
  const specs: Record<string, string> = {};
  f.specifications.split("\n").forEach((line) => {
    const idx = line.indexOf(":");
    if (idx > 0) specs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  });
  return {
    slug: f.slug.toLowerCase().trim().replace(/\s+/g, "-"),
    name: f.name.trim(),
    manufacturer: f.manufacturer.trim(),
    model: f.model.trim(),
    year: Number(f.year) || new Date().getFullYear(),
    trim: f.trim.trim() || null,
    category: f.category,
    subcategory: f.subcategory.trim() || null,
    condition: f.condition,
    priceUsd: Math.round(Number(f.priceUsd)) || 0,
    originalPriceUsd: f.originalPriceUsd ? Math.round(Number(f.originalPriceUsd)) : null,
    priceType: f.priceType || "fixed",
    mileageKm: f.mileageKm === "" ? null : Number(f.mileageKm),
    transmission: f.transmission,
    fuelType: f.fuelType,
    bodyType: f.bodyType.trim() || null,
    exteriorColor: f.exteriorColor.trim() || null,
    interiorColor: f.interiorColor.trim() || null,
    seats: f.seats ? Number(f.seats) : null,
    doors: f.doors ? Number(f.doors) : null,
    vin: f.vin.trim() || null,
    countryOfOrigin: f.countryOfOrigin.trim() || null,
    description: f.description.trim() || null,
    images: f.images.split("\n").map((s) => s.trim()).filter(Boolean),
    features: f.features.split("\n").map((s) => s.trim()).filter(Boolean),
    specifications: specs,
    availability: f.availability,
    location: f.location.trim() || "Lagos, Nigeria",
    ...extras,
  };
}

export default function AdminPage() {
  const [auth, setAuth] = useState<"checking" | "yes" | "no">("checking");
  const [tab, setTab] = useState<Tab>("overview");

  // login
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // data
  const [stats, setStats] = useState<any>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vSearch, setVSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [viewings, setViewings] = useState<any[]>([]);
  const [sell, setSell] = useState<any[]>([]);
  const [financing, setFinancing] = useState<any[]>([]);
  const [dbStatus, setDbStatus] = useState<{ configured: boolean; tablesReady: boolean; vehicles: number; hint?: string } | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [demoCatalog, setDemoCatalog] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  // vehicle modal
  const [modal, setModal] = useState<null | { mode: "add" | "edit"; slug?: string }>(null);
  const [form, setForm] = useState<Record<string, string>>(EMPTY_VEHICLE);
  const [flags, setFlags] = useState({ featured: false, newArrival: false, dutyCleared: true, negotiable: false, samplePrice: true });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deleting, setDeleting] = useState("");

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/me");
      setAuth(res.ok ? "yes" : "no");
    } catch {
      setAuth("no");
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) setStats(await res.json());
    } catch { /* ignore */ }
  }, []);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles?limit=60&search=${encodeURIComponent(vSearch)}`);
      const data = await res.json();
      setVehicles(data.vehicles || []);
      setDemoCatalog(data.source === "demo-catalog");
    } catch { /* ignore */ }
    setLoading(false);
  }, [vSearch]);

  const loadTab = useCallback(
    async (t: Tab) => {
      if (t === "enquiries") {
        const r = await fetch("/api/enquiries");
        if (r.ok) setEnquiries((await r.json()).enquiries || []);
      } else if (t === "viewings") {
        const r = await fetch("/api/viewings");
        if (r.ok) setViewings((await r.json()).viewings || []);
      } else if (t === "sell") {
        const r = await fetch("/api/sell");
        if (r.ok) setSell((await r.json()).submissions || []);
      } else if (t === "financing") {
        const r = await fetch("/api/financing");
        if (r.ok) setFinancing((await r.json()).applications || []);
      } else if (t === "users") {
        const r = await fetch("/api/admin/users");
        if (r.ok) setUsers((await r.json()).users || []);
      } else if (t === "vehicles") {
        loadVehicles();
      } else if (t === "overview") {
        loadStats();
      }
    },
    [loadVehicles, loadStats]
  );

  useEffect(() => {
    if (auth === "yes") loadTab(tab);
  }, [auth, tab, loadTab]);

  const loadDbStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/seed");
      if (res.ok) setDbStatus(await res.json());
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (auth === "yes" && tab === "overview") loadDbStatus();
  }, [auth, tab, loadDbStatus]);

  async function seedNow() {
    setSeeding(true);
    setSeedMsg("");
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seeding failed");
      setSeedMsg(`Done — ${data.inserted} new rows added, ${data.vehicles} vehicles total.`);
      loadDbStatus();
      loadStats();
    } catch (err) {
      setSeedMsg(err instanceof Error ? err.message : "Seeding failed");
    } finally {
      setSeeding(false);
    }
  }

  useEffect(() => {
    if (auth !== "yes" || tab !== "vehicles") return;
    const t = setTimeout(loadVehicles, 400);
    return () => clearTimeout(t);
  }, [vSearch, auth, tab, loadVehicles]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      setAuth("yes");
    } catch {
      setLoginError("Invalid username or password.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuth("no");
    setUsername("");
    setPassword("");
  }

  function openAdd() {
    setForm({ ...EMPTY_VEHICLE });
    setFlags({ featured: false, newArrival: true, dutyCleared: true, negotiable: false, samplePrice: true });
    setModalError("");
    setModal({ mode: "add" });
  }

  function openEdit(v: Vehicle) {
    setForm(vehicleToForm(v));
    setFlags({
      featured: v.featured,
      newArrival: v.newArrival,
      dutyCleared: v.dutyCleared,
      negotiable: v.negotiable,
      samplePrice: v.samplePrice,
    });
    setModalError("");
    setModal({ mode: "edit", slug: v.slug });
  }

  async function saveVehicle(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      const payload = formToPayload(form, flags);
      if (!payload.slug || !payload.name || !payload.manufacturer || !payload.model || !payload.priceUsd) {
        throw new Error("Slug, name, manufacturer, model and price (USD) are required.");
      }
      const url = modal?.mode === "edit" ? `/api/vehicles/${modal.slug}` : "/api/vehicles";
      const res = await fetch(url, {
        method: modal?.mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setModal(null);
      loadVehicles();
      loadStats();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function deleteVehicle(slug: string) {
    if (!confirm(`Delete "${slug}"? This cannot be undone.`)) return;
    setDeleting(slug);
    try {
      const res = await fetch(`/api/vehicles/${slug}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setVehicles((vs) => vs.filter((v) => v.slug !== slug));
    } catch {
      alert("Failed to delete vehicle");
    } finally {
      setDeleting("");
    }
  }

  async function updateStatus(endpoint: string, id: number, status: string, refresh: () => void) {
    try {
      await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      refresh();
    } catch { /* ignore */ }
  }

  async function deleteUser(id: number, email: string) {
    if (!confirm(`Delete account ${email}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setUsers((us) => us.filter((u) => u.id !== id));
    } catch {
      alert("Failed to delete user");
    }
  }

  async function uploadPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setModalError("");
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Upload failed for ${file.name}`);
        urls.push(data.url);
      }
      setForm((f) => ({ ...f, images: [f.images, ...urls].filter(Boolean).join("\n") }));
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  /* ── Auth gate ── */
  if (auth === "checking") {
    return (
      <div className="grid min-h-screen place-items-center pt-[72px]">
        <Loader2 className="h-8 w-8 animate-spin text-white/50" />
      </div>
    );
  }

  if (auth === "no") {
    return (
      <div className="relative grid min-h-screen place-items-center overflow-hidden px-5 pt-[72px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-rocket.jpg" onError={(e) => { const el = e.currentTarget; el.onerror = null; el.src = "https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"; }} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]/90" />
        <form onSubmit={login} className="relative w-full max-w-md border border-white/15 bg-black/80 p-8 backdrop-blur-xl md:p-10">
          <SpaceXLogo className="h-7 w-auto text-white" />
          <h1 className="font-display mt-5 text-xl tracking-[0.12em] text-white">ADMIN ACCESS</h1>
          <p className="mt-2 text-sm text-white/55">Restricted area. Authorized personnel only.</p>
          <div className="mt-6 space-y-4">
            <label className="block"><span className={label}>USERNAME</span><input value={username} onChange={(e) => setUsername(e.target.value)} className={field} autoComplete="username" /></label>
            <label className="block"><span className={label}>PASSWORD</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} autoComplete="current-password" /></label>
          </div>
          {loginError && <p className="mt-4 text-sm text-red-400">{loginError}</p>}
          <button disabled={loggingIn} className={`${btnPrimary} mt-6 w-full !py-3.5`}>
            {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />} {loggingIn ? "SIGNING IN…" : "SIGN IN"}
          </button>
          <p className="mt-4 text-center text-[11px] text-white/35">Configure ADMIN_USERNAME, ADMIN_PASSWORD and ADMIN_SESSION_SECRET in your environment before production.</p>
        </form>
      </div>
    );
  }

  /* ── Dashboard ── */
  return (
    <div className="min-h-screen bg-[#070707] pt-[72px]">
      <div className="border-b border-white/10 bg-black/60">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-10">
          <div>
            <SpaceXLogo className="h-6 w-auto text-white" />
            <h1 className="font-display mt-1 text-sm tracking-[0.25em] text-white/70">ADMIN DASHBOARD</h1>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/estates" className={btnGhost}>ESTATES MANAGER</Link>
            <Link href="/" className={btnGhost}>VIEW SITE</Link>
            <button onClick={logout} className={btnGhost}><LogOut className="h-3.5 w-3.5" /> LOGOUT</button>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1500px] gap-1 overflow-x-auto px-5 md:px-10">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[11px] font-bold tracking-[0.18em] transition ${
                tab === t.key ? "border-white text-white" : "border-transparent text-white/45 hover:text-white"
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-10">
        {tab === "overview" && (
          <>
            <div className="mb-4 flex flex-col gap-4 border border-white/10 bg-[#0c0c0c] p-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <Database className="mt-0.5 h-6 w-6 shrink-0 text-white/70" />
                <div>
                  <p className="text-[10px] tracking-[0.25em] text-white/45">SUPABASE DATABASE</p>
                  <p className="mt-1 text-sm text-white/80">
                    {!dbStatus
                      ? "Checking connection…"
                      : !dbStatus.configured
                        ? "Not configured — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
                        : !dbStatus.tablesReady
                          ? "Reachable, but tables are missing — apply supabase/schema.sql once."
                          : `Connected — ${dbStatus.vehicles} vehicles in catalogue.`}
                  </p>
                  {seedMsg && <p className="mt-1 text-xs text-sky-200/90">{seedMsg}</p>}
                </div>
              </div>
              <button onClick={seedNow} disabled={seeding || !dbStatus?.tablesReady} className={btnPrimary} title="Insert demo inventory (skips existing slugs)">
                {seeding && <Loader2 className="h-4 w-4 animate-spin" />}
                {seeding ? "SEEDING…" : "SEED DEMO INVENTORY"}
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { l: "TOTAL VEHICLES", v: stats?.totals?.vehicles ?? "—", icon: Car },
                { l: "INVENTORY VALUE (USD)", v: stats ? formatUSD(stats.totals.inventoryValueUsd) : "—", icon: TrendingUp },
                { l: "NEW ENQUIRIES", v: stats?.totals?.newEnquiries ?? "—", icon: MessagesSquare },
                { l: "PENDING VIEWINGS", v: stats?.totals?.pendingViewings ?? "—", icon: CalendarCheck },
              ].map((c) => (
                <div key={c.l} className="border border-white/10 bg-[#0c0c0c] p-6">
                  <c.icon className="h-5 w-5 text-white/60" />
                  <p className="mt-3 text-2xl font-bold text-white">{c.v}</p>
                  <p className="mt-1 text-[10px] tracking-[0.25em] text-white/45">{c.l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="border border-white/10 bg-[#0c0c0c] p-6">
                <h3 className="font-display text-xs tracking-[0.2em] text-white">BY CATEGORY</h3>
                <div className="mt-4 space-y-3">
                  {(stats?.byCategory || []).map((c: any) => (
                    <div key={c.category} className="flex items-center justify-between text-sm">
                      <span className="text-white/70 capitalize">{c.category}</span>
                      <span className="font-bold text-white">{c.value}</span>
                    </div>
                  ))}
                  {(!stats?.byCategory || stats.byCategory.length === 0) && <p className="text-sm text-white/40">No data yet.</p>}
                </div>
                <h3 className="font-display mt-8 text-xs tracking-[0.2em] text-white">MOST VIEWED</h3>
                <div className="mt-4 space-y-3">
                  {(stats?.topViewed || []).map((t: any) => (
                    <div key={t.slug} className="flex items-center justify-between gap-4 text-sm">
                      <Link href={`/vehicles/${t.slug}`} className="truncate text-white/70 hover:text-white">{t.name}</Link>
                      <span className="inline-flex shrink-0 items-center gap-1 text-white/50"><Eye className="h-3.5 w-3.5" />{t.views}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-white/10 bg-[#0c0c0c] p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xs tracking-[0.2em] text-white">RECENT ENQUIRIES</h3>
                  <button onClick={() => setTab("enquiries")} className="text-[11px] tracking-[0.2em] text-white/50 hover:text-white">VIEW ALL</button>
                </div>
                <div className="mt-4 space-y-3">
                  {(stats?.recentEnquiries || []).map((e: any) => (
                    <div key={e.id} className="border-b border-white/5 pb-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium text-white">{e.name} <span className="font-normal text-white/45">· {e.phone}</span></p>
                        <span className="shrink-0 text-[11px] text-white/40">{timeAgo(e.createdAt)}</span>
                      </div>
                      <p className="mt-1 truncate text-white/55">{e.vehicleName || e.type} — {e.message || "No message"}</p>
                    </div>
                  ))}
                  {(!stats?.recentEnquiries || stats.recentEnquiries.length === 0) && <p className="text-sm text-white/40">No enquiries yet.</p>}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "vehicles" && (
          <>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input value={vSearch} onChange={(e) => setVSearch(e.target.value)} placeholder="Search vehicles…" className={`${field} !pl-10 !py-3`} />
              </label>
              <button onClick={openAdd} disabled={demoCatalog} title={demoCatalog ? "Connect Supabase to manage inventory" : undefined} className={`${btnPrimary} !py-3`}><Plus className="h-4 w-4" /> ADD VEHICLE</button>
            </div>
            {demoCatalog && (
              <p className="mt-4 border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-xs leading-relaxed text-amber-100/90">
                Showing the read-only bundled demo catalog — Supabase is not connected. Configure Supabase
                to add, edit, or delete inventory. No changes can be saved in demo mode.
              </p>
            )}
            <div className="mt-4 overflow-x-auto border border-white/10">
              <table className="w-full min-w-[860px] border-collapse bg-[#0c0c0c] text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-[10px] tracking-[0.2em] text-white/45">
                    <th className="p-3.5 font-semibold">VEHICLE</th>
                    <th className="p-3.5 font-semibold">CATEGORY</th>
                    <th className="p-3.5 font-semibold">PRICE (USD)</th>
                    <th className="p-3.5 font-semibold">STATUS</th>
                    <th className="p-3.5 font-semibold">FLAGS</th>
                    <th className="p-3.5 text-right font-semibold">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && vehicles.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-white/40"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></td></tr>
                  )}
                  {vehicles.map((v) => (
                    <tr key={v.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="p-3.5">
                        <Link href={`/vehicles/${v.slug}`} className="font-medium text-white hover:underline">{v.manufacturer} {v.name}</Link>
                        <p className="text-xs text-white/45">{v.year} · {v.condition} · {v.views ?? 0} views</p>
                      </td>
                      <td className="p-3.5 text-white/70 capitalize">{v.category}</td>
                      <td className="p-3.5 font-bold text-white">{formatUSD(v.priceUsd)}{v.samplePrice && <span className="ml-1 text-[9px] font-normal text-white/40">SAMPLE</span>}</td>
                      <td className="p-3.5">
                        <select
                          value={v.availability}
                          onChange={async (e) => {
                            await fetch(`/api/vehicles/${v.slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ availability: e.target.value }) });
                            loadVehicles();
                          }}
                          className="border border-white/15 bg-black px-2 py-1.5 text-xs text-white"
                          aria-label="Availability"
                        >
                          {AVAILABILITY.map((a) => (
                            <option key={a.key} value={a.key}>{a.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3.5 text-xs text-white/55">
                        {[v.featured && "★ Featured", v.newArrival && "● New"].filter(Boolean).join(" · ") || "—"}
                      </td>
                      <td className="p-3.5">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(v)} aria-label="Edit" className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/70 hover:border-white hover:text-white"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => deleteVehicle(v.slug)} disabled={deleting === v.slug} aria-label="Delete" className="flex h-9 w-9 items-center justify-center border border-red-500/40 text-red-300 hover:bg-red-500/15 disabled:opacity-50">
                            {deleting === v.slug ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && vehicles.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-white/40">No vehicles found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "users" && (
          <div>
            <p className="mb-4 text-xs tracking-[0.25em] text-white/50">CUSTOMER ACCOUNTS · {users.length}</p>
            {users.length === 0 ? (
              <p className="border border-dashed border-white/20 p-10 text-center text-sm text-white/40">No customer accounts yet.</p>
            ) : (
              <div className="space-y-3">
                {users.map((u: any) => (
                  <div key={u.id} className="flex flex-col gap-3 border border-white/10 bg-[#0c0c0c] p-5 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0 text-sm">
                      <p className="font-medium text-white">{u.name} <span className="font-normal text-white/45">· {u.email}{u.phone ? ` · ${u.phone}` : ""}</span></p>
                      <p className="mt-1 text-[11px] text-white/35">Joined {timeAgo(u.createdAt)}</p>
                    </div>
                    <button onClick={() => deleteUser(u.id, u.email)} className="inline-flex shrink-0 items-center gap-2 border border-red-500/40 px-4 py-2 text-[11px] font-bold tracking-[0.15em] text-red-300 transition hover:bg-red-500/15">
                      <Trash2 className="h-3.5 w-3.5" /> DELETE
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "enquiries" && (
          <DataTable
            title="ENQUIRIES"
            rows={enquiries}
            empty="No enquiries yet."
            onStatus={(id, s) => updateStatus("/api/enquiries", id, s, () => loadTab("enquiries"))}
            statuses={["new", "contacted", "closed"]}
            render={(e: any) => (
              <>
                <p className="font-medium text-white">{e.name} <span className="font-normal text-white/45">· {e.phone}{e.email ? ` · ${e.email}` : ""}</span></p>
                <p className="mt-1 text-white/60">{e.vehicleName ? `${e.vehicleName} — ` : `[${e.type}] `}{e.message || "No message"}</p>
                <p className="mt-1 text-[11px] text-white/35">{timeAgo(e.createdAt)}</p>
              </>
            )}
          />
        )}

        {tab === "viewings" && (
          <DataTable
            title="VIEWING REQUESTS"
            rows={viewings}
            empty="No viewing requests yet."
            onStatus={(id, s) => updateStatus("/api/viewings", id, s, () => loadTab("viewings"))}
            statuses={["pending", "confirmed", "completed", "cancelled"]}
            render={(e: any) => (
              <>
                <p className="font-medium text-white">{e.name} <span className="font-normal text-white/45">· {e.phone}</span></p>
                <p className="mt-1 text-white/60">{e.vehicleName || "General viewing"} — {e.date || "No date"} {e.time || ""} @ {e.location}</p>
                {e.message && <p className="mt-1 text-white/55">{e.message}</p>}
                <p className="mt-1 text-[11px] text-white/35">{timeAgo(e.createdAt)}</p>
              </>
            )}
          />
        )}

        {tab === "sell" && (
          <DataTable
            title="SELL-YOUR-VEHICLE SUBMISSIONS"
            rows={sell}
            empty="No submissions yet."
            onStatus={(id, s) => updateStatus("/api/sell", id, s, () => loadTab("sell"))}
            statuses={["pending", "reviewing", "offered", "accepted", "rejected"]}
            render={(e: any) => (
              <>
                <p className="font-medium text-white">{e.manufacturer} {e.model} {e.year ? `(${e.year})` : ""} <span className="font-normal text-white/45">· {e.name} · {e.phone}</span></p>
                <p className="mt-1 text-white/60">
                  {e.condition || "—"} · {e.mileageKm ? `${Number(e.mileageKm).toLocaleString()} km` : "—"} · expects {e.priceExpectationUsd ? formatUSD(e.priceExpectationUsd) : "—"}
                </p>
                {e.description && <p className="mt-1 text-white/55">{e.description}</p>}
                <p className="mt-1 text-[11px] text-white/35">{timeAgo(e.createdAt)}</p>
              </>
            )}
          />
        )}

        {tab === "financing" && (
          <DataTable
            title="FINANCING APPLICATIONS"
            rows={financing}
            empty="No applications yet."
            onStatus={(id, s) => updateStatus("/api/financing", id, s, () => loadTab("financing"))}
            statuses={["new", "reviewing", "approved", "declined"]}
            render={(e: any) => (
              <>
                <p className="font-medium text-white">{e.name} <span className="font-normal text-white/45">· {e.phone} · {e.plan}</span></p>
                <p className="mt-1 text-white/60">
                  {e.vehicleName || "—"} · price {e.vehiclePriceUsd ? formatUSD(e.vehiclePriceUsd) : "—"} · deposit {e.depositUsd ? formatUSD(e.depositUsd) : "—"} · {e.termMonths || "—"} mo
                  {e.employment ? ` · ${e.employment}` : ""}
                </p>
                {e.message && <p className="mt-1 text-white/55">{e.message}</p>}
                <p className="mt-1 text-[11px] text-white/35">{timeAgo(e.createdAt)}</p>
              </>
            )}
          />
        )}
      </div>

      {/* ── Vehicle modal ── */}
      {modal && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form onSubmit={saveVehicle} className="mx-auto my-8 w-full max-w-4xl border border-white/15 bg-[#0b0b0b] p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base tracking-[0.15em] text-white">
                {modal.mode === "add" ? "ADD VEHICLE" : `EDIT — ${form.slug}`}
              </h2>
              <button type="button" onClick={() => setModal(null)} aria-label="Close" className="flex h-9 w-9 items-center justify-center border border-white/20 text-white/70 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block"><span className={label}>SLUG *</span><input value={form.slug} onChange={set("slug")} disabled={modal.mode === "edit"} className={field} placeholder="tesla-model-y-2023" /></label>
              <label className="block"><span className={label}>NAME *</span><input value={form.name} onChange={set("name")} className={field} placeholder="Model Y Long Range" /></label>
              <label className="block"><span className={label}>MANUFACTURER *</span><input value={form.manufacturer} onChange={set("manufacturer")} className={field} placeholder="Tesla" list="dl-manufacturers" />
                <datalist id="dl-manufacturers">{catalogueManufacturers().map((m) => (<option key={m} value={m} />))}</datalist>
              </label>
              <label className="block"><span className={label}>MODEL *</span><input value={form.model} onChange={set("model")} className={field} placeholder="Model Y" list="dl-models" />
                <datalist id="dl-models">{catalogueModels(form.manufacturer).map((m) => (<option key={m} value={m} />))}</datalist>
              </label>
              <label className="block"><span className={label}>YEAR</span><input type="number" value={form.year} onChange={set("year")} className={field} /></label>
              <label className="block"><span className={label}>TRIM / VARIANT</span><input value={form.trim} onChange={set("trim")} className={field} placeholder="Long Range AWD" /></label>
              <label className="block"><span className={label}>PRICE — USD ($) *</span><input type="number" min={0} value={form.priceUsd} onChange={set("priceUsd")} className={`${field} !border-white/40 font-bold`} placeholder="52000" /></label>
              <label className="block"><span className={label}>ORIGINAL PRICE — USD (OPTIONAL)</span><input type="number" min={0} value={form.originalPriceUsd} onChange={set("originalPriceUsd")} className={field} placeholder="For discounts" /></label>
              <label className="block"><span className={label}>PRICE TYPE</span>
                <select value={form.priceType} onChange={set("priceType")} className={field}>
                  {PRICE_TYPES.map((p) => (<option key={p.key} value={p.key}>{p.label}</option>))}
                </select>
              </label>
              <label className="block"><span className={label}>CATEGORY</span>
                <select value={form.category} onChange={set("category")} className={field}>
                  {CATEGORIES.map((c) => (<option key={c.key} value={c.key}>{c.label}</option>))}
                </select>
              </label>
              <label className="block"><span className={label}>SUBCATEGORY</span><input value={form.subcategory} onChange={set("subcategory")} className={field} placeholder="Electric SUV" /></label>
              <label className="block"><span className={label}>CONDITION</span>
                <select value={form.condition} onChange={set("condition")} className={field}>
                  {CONDITIONS.map((c) => (<option key={c.key} value={c.key}>{c.label}</option>))}
                </select>
              </label>
              <label className="block"><span className={label}>MILEAGE (KM)</span><input type="number" min={0} value={form.mileageKm} onChange={set("mileageKm")} className={field} placeholder="0 for new" /></label>
              <label className="block"><span className={label}>TRANSMISSION</span><input value={form.transmission} onChange={set("transmission")} className={field} /></label>
              <label className="block"><span className={label}>FUEL</span>
                <select value={form.fuelType} onChange={set("fuelType")} className={field}>
                  {["Petrol", "Diesel", "Electric", "Hybrid"].map((f) => (<option key={f}>{f}</option>))}
                </select>
              </label>
              <label className="block"><span className={label}>BODY TYPE</span><input value={form.bodyType} onChange={set("bodyType")} className={field} placeholder="SUV" /></label>
              <label className="block"><span className={label}>EXTERIOR COLOUR</span><input value={form.exteriorColor} onChange={set("exteriorColor")} className={field} /></label>
              <label className="block"><span className={label}>INTERIOR COLOUR</span><input value={form.interiorColor} onChange={set("interiorColor")} className={field} /></label>
              <label className="block"><span className={label}>SEATS</span><input type="number" min={0} value={form.seats} onChange={set("seats")} className={field} placeholder="5" /></label>
              <label className="block"><span className={label}>DOORS</span><input type="number" min={0} value={form.doors} onChange={set("doors")} className={field} placeholder="4" /></label>
              <label className="block"><span className={label}>VIN (IF AUTHORISED)</span><input value={form.vin} onChange={set("vin")} className={field} placeholder="17-character VIN" maxLength={32} /></label>
              <label className="block"><span className={label}>COUNTRY OF ORIGIN</span><input value={form.countryOfOrigin} onChange={set("countryOfOrigin")} className={field} placeholder="Japan" /></label>
              <label className="block"><span className={label}>AVAILABILITY</span>
                <select value={form.availability} onChange={set("availability")} className={field}>
                  {AVAILABILITY.map((a) => (<option key={a.key} value={a.key}>{a.label}</option>))}
                </select>
              </label>
              <label className="block"><span className={label}>LOCATION</span><input value={form.location} onChange={set("location")} className={field} /></label>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
              {([
                ["featured", "Featured"],
                ["newArrival", "New arrival"],
                ["dutyCleared", "Duty cleared"],
                ["negotiable", "Negotiable"],
                ["samplePrice", "Sample price label"],
              ] as const).map(([k, l]) => (
                <label key={k} className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={flags[k]} onChange={(e) => setFlags((f) => ({ ...f, [k]: e.target.checked }))} className="h-4 w-4 accent-white" /> {l}
                </label>
              ))}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <label className="block"><span className={label}>DESCRIPTION</span><textarea rows={5} value={form.description} onChange={set("description")} className={field} /></label>
              <div className="block">
                <span className={label}>UPLOAD PHOTOS (SUPABASE STORAGE)</span>
                <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-white/25 px-4 py-3 text-[11px] font-bold tracking-[0.2em] text-white/70 transition hover:border-white hover:text-white">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploading ? "UPLOADING…" : "CHOOSE IMAGES"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" disabled={uploading} onChange={(e) => { uploadPhotos(e.target.files); e.target.value = ""; }} />
                </label>
                <label className="mt-3 block"><span className={label}>IMAGE URLS — ONE PER LINE</span><textarea rows={4} value={form.images} onChange={set("images")} className={field} placeholder="https://…" /></label>
              </div>
              <label className="block"><span className={label}>FEATURES — ONE PER LINE</span><textarea rows={5} value={form.features} onChange={set("features")} className={field} /></label>
              <label className="block"><span className={label}>SPECIFICATIONS — KEY: VALUE PER LINE</span><textarea rows={5} value={form.specifications} onChange={set("specifications")} className={field} placeholder={"Engine: 3.0L I6 Turbo\nPower: 429 hp"} /></label>
            </div>

            {modalError && <p className="mt-4 text-sm text-red-400">{modalError}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setModal(null)} className={btnGhost}>CANCEL</button>
              <button disabled={saving} className={btnPrimary}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? "SAVING…" : modal.mode === "add" ? "ADD VEHICLE" : "SAVE CHANGES"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function DataTable({
  title, rows, empty, render, onStatus, statuses,
}: {
  title: string;
  rows: any[];
  empty: string;
  render: (row: any) => React.ReactNode;
  onStatus: (id: number, status: string) => void;
  statuses: string[];
}) {
  return (
    <div>
      <p className="mb-4 text-xs tracking-[0.25em] text-white/50">{title} · {rows.length}</p>
      {rows.length === 0 ? (
        <p className="border border-dashed border-white/20 p-10 text-center text-sm text-white/40">{empty}</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-col gap-3 border border-white/10 bg-[#0c0c0c] p-5 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1 text-sm">{render(r)}</div>
              <select
                value={r.status}
                onChange={(e) => onStatus(r.id, e.target.value)}
                className="shrink-0 border border-white/15 bg-black px-3 py-2 text-xs uppercase tracking-[0.12em] text-white"
                aria-label="Status"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
