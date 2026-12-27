"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, ChevronDown, Loader2 } from "lucide-react";
import VehicleCard from "./VehicleCard";
import { formatUSD } from "@/lib/format";
import { CATEGORIES, CONDITIONS, AVAILABILITY, TRANSMISSIONS, BODY_STYLES } from "@/lib/site";
import type { Vehicle } from "@/db/schema";

type Props = {
  presetCategory?: string;
  lockCategory?: boolean;
  initialSearch?: string;
  initialManufacturer?: string;
};

const SORTS = [
  { key: "newest", label: "Recently added" },
  { key: "featured", label: "Featured vehicles" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "year-desc", label: "Newest models" },
  { key: "year-asc", label: "Oldest models" },
];

const FUELS = ["Petrol", "Diesel", "Electric", "Hybrid"];
const YEARS = ["2024", "2022", "2020", "2018", "2015", "2010", "2000", "1990"];
const PAGE_SIZE = 24;

export default function ShowroomClient({ presetCategory = "", lockCategory = false, initialSearch = "", initialManufacturer = "" }: Props) {
  const [search, setSearch] = useState(initialSearch);
  const [debounced, setDebounced] = useState(initialSearch);
  const [category, setCategory] = useState(presetCategory);
  const [manufacturer, setManufacturer] = useState(initialManufacturer);
  const [model, setModel] = useState("");
  const [condition, setCondition] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [bodyStyle, setBodyStyle] = useState("");
  const [country, setCountry] = useState("");
  const [availability, setAvailability] = useState("available");
  const [minYear, setMinYear] = useState("");
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(500000);
  const [showFilters, setShowFilters] = useState(!!initialManufacturer);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [makers, setMakers] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (debounced) p.set("search", debounced);
    if (category) p.set("category", category);
    if (manufacturer) p.set("manufacturer", manufacturer);
    if (model.trim()) p.set("model", model.trim());
    if (condition) p.set("condition", condition);
    if (fuel) p.set("fuel", fuel);
    if (transmission) p.set("transmission", transmission);
    if (bodyStyle) p.set("bodyStyle", bodyStyle);
    if (country) p.set("country", country);
    if (availability) p.set("availability", availability);
    if (sort) p.set("sort", sort);
    if (sort === "featured") p.set("featured", "true");
    if (maxPrice < 500000) p.set("maxPrice", String(maxPrice));
    p.set("limit", String(PAGE_SIZE));
    return p.toString();
  }, [debounced, category, manufacturer, model, condition, fuel, transmission, bodyStyle, country, availability, sort, maxPrice]);

  const load = useCallback(async (pageNum: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const res = await fetch(`/api/vehicles?${query}&page=${pageNum}`);
      const data = await res.json();
      let list: Vehicle[] = data.vehicles || [];
      if (minYear) list = list.filter((v) => v.year >= Number(minYear));
      setVehicles((prev) => (append ? [...prev, ...list] : list));
      if (!append) setTotal(data.total ?? list.length);
      setTotalPages(data.totalPages || 1);
      setPage(pageNum);
      setMakers(data.manufacturers || []);
      setCountries(data.countries || []);
    } catch {
      if (!append) setVehicles([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [query, minYear]);

  useEffect(() => {
    load(1, false);
  }, [load]);

  const clearAll = () => {
    setSearch("");
    if (!lockCategory) setCategory("");
    setManufacturer("");
    setModel("");
    setCondition("");
    setFuel("");
    setTransmission("");
    setBodyStyle("");
    setCountry("");
    setAvailability("available");
    setMinYear("");
    setSort("newest");
    setMaxPrice(500000);
  };

  const activeCount =
    (debounced ? 1 : 0) +
    (category && !lockCategory ? 1 : 0) +
    (manufacturer ? 1 : 0) +
    (model.trim() ? 1 : 0) +
    (condition ? 1 : 0) +
    (fuel ? 1 : 0) +
    (transmission ? 1 : 0) +
    (bodyStyle ? 1 : 0) +
    (country ? 1 : 0) +
    (availability !== "available" ? 1 : 0) +
    (minYear ? 1 : 0) +
    (maxPrice < 500000 ? 1 : 0);

  const selectCls =
    "w-full appearance-none border border-white/15 bg-black/60 px-4 py-3 pr-10 text-sm text-white outline-none transition focus:border-white/60";

  return (
    <div>
      {/* Search + sort bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, manufacturer or model — e.g. G 63, Taycan, Ninja…"
            className="w-full border border-white/15 bg-black/60 py-3.5 pl-11 pr-10 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60"
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <div className="flex gap-3">
          <label className="relative min-w-[200px] flex-1 lg:flex-none">
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls} aria-label="Sort vehicles">
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          </label>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center gap-2 border px-5 py-3 text-[11px] font-semibold tracking-[0.2em] transition ${
              showFilters || activeCount > 0 ? "border-white bg-white text-black" : "border-white/30 text-white hover:border-white"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            FILTERS {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>

      {/* Category pills */}
      {!lockCategory && (
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategory("")}
            className={`whitespace-nowrap border px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] transition ${
              category === "" ? "border-white bg-white text-black" : "border-white/20 text-white/70 hover:border-white/60 hover:text-white"
            }`}
          >
            ALL
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCategory(category === c.key ? "" : c.key)}
              className={`whitespace-nowrap border px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] transition ${
                category === c.key ? "border-white bg-white text-black" : "border-white/20 text-white/70 hover:border-white/60 hover:text-white"
              }`}
            >
              {c.label.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Expandable filters */}
      {showFilters && (
        <div className="animate-fade-in mt-4 grid gap-4 border border-white/12 bg-[#0b0b0b] p-5 md:grid-cols-3 md:p-6 xl:grid-cols-4">
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">MANUFACTURER</span>
            <select value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className={selectCls}>
              <option value="">All manufacturers</option>
              {makers.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">MODEL</span>
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. 911, G 63, Ninja" className="w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">CONDITION</span>
            <select value={condition} onChange={(e) => setCondition(e.target.value)} className={selectCls}>
              <option value="">New & used</option>
              {CONDITIONS.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">FUEL TYPE</span>
            <select value={fuel} onChange={(e) => setFuel(e.target.value)} className={selectCls}>
              <option value="">All fuel types</option>
              {FUELS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">TRANSMISSION</span>
            <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className={selectCls}>
              <option value="">Any transmission</option>
              {TRANSMISSIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">BODY STYLE</span>
            <select value={bodyStyle} onChange={(e) => setBodyStyle(e.target.value)} className={selectCls}>
              <option value="">All body styles</option>
              {BODY_STYLES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">COUNTRY OF ORIGIN</span>
            <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. Japan, Germany" list="dl-countries" className="w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/60" />
            <datalist id="dl-countries">
              {countries.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">AVAILABILITY</span>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={selectCls}>
              <option value="available">Available now</option>
              <option value="">All statuses</option>
              {AVAILABILITY.map((a) => (
                <option key={a.key} value={a.key}>{a.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <label className="relative block">
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">MODEL YEAR FROM</span>
            <select value={minYear} onChange={(e) => setMinYear(e.target.value)} className={selectCls}>
              <option value="">Any year</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y} or newer</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-white/40" />
          </label>
          <div>
            <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.25em] text-white/50">
              MAX PRICE · {formatUSD(maxPrice)}{maxPrice >= 500000 ? "+" : ""}
            </span>
            <input
              type="range" min={5000} max={500000} step={5000} value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-white" aria-label="Maximum price"
            />
            <div className="mt-1 flex justify-between text-[10px] text-white/40">
              <span>$5,000</span><span>$500,000+</span>
            </div>
          </div>
          <div className="flex flex-col justify-end gap-3">
            {activeCount > 0 && (
              <button onClick={clearAll} className="text-left text-[11px] font-semibold tracking-[0.2em] text-white/50 underline-offset-4 hover:text-white hover:underline">
                CLEAR ALL FILTERS ({activeCount})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-xs tracking-[0.2em] text-white/50">
          {loading ? "LOADING…" : `${total} VEHICLE${total === 1 ? "" : "S"} · ALL PRICES IN USD`}
        </p>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse border border-white/10 bg-[#0b0b0b]">
              <div className="aspect-[16/10] bg-white/5" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 bg-white/10" />
                <div className="h-5 w-3/4 bg-white/10" />
                <div className="h-6 w-1/2 bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="mt-6 border border-dashed border-white/20 bg-[#0b0b0b] p-12 text-center">
          <p className="font-display text-lg tracking-[0.15em] text-white">NO VEHICLES FOUND</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
            Try adjusting your search or filters — or tell us the exact vehicle you want and we will source it for you.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={clearAll} className="btn-ghost-line border border-white/40 px-6 py-3 text-[11px] font-semibold tracking-[0.25em] text-white">
              CLEAR FILTERS
            </button>
            <a href="/contact" className="bg-white px-6 py-3 text-[11px] font-semibold tracking-[0.25em] text-black transition hover:bg-white/85">
              REQUEST A VEHICLE
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {vehicles.map((v, i) => (
              <VehicleCard key={v.id} vehicle={v} priority={i < 3} />
            ))}
          </div>
          {page < totalPages && (
            <div className="mt-10 text-center">
              <button
                onClick={() => load(page + 1, true)}
                disabled={loadingMore}
                className="btn-ghost-line inline-flex items-center gap-3 border border-white/40 px-10 py-4 text-[11px] font-bold tracking-[0.25em] text-white disabled:opacity-60"
              >
                {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                {loadingMore ? "LOADING…" : `LOAD MORE (${vehicles.length} OF ${total})`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
