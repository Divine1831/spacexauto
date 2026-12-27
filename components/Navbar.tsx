
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  GitCompareArrows,
  Search,
  ChevronDown,
  X,
  ArrowRight,
  User,
} from "lucide-react";
import { DESKTOP_NAV, SITE } from "@/lib/site";
import { formatUSD } from "@/lib/format";
import SpaceXLogo from "./SpaceXLogo";
import type { Vehicle } from "@/db/schema";

export { default as SpaceXWordmark } from "./SpaceXLogo";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [counts, setCounts] = useState({ wishlist: 0, compare: 0 });
  const [drop, setDrop] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Vehicle[]>([]);
  const [searching, setSearching] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setDrop(null);
  }, [pathname]);

  useEffect(() => {
    const read = () => {
      try {
        const w = JSON.parse(
          localStorage.getItem("spacex_wishlist") || "[]"
        );
        const c = JSON.parse(
          localStorage.getItem("spacex_compare") || "[]"
        );

        setCounts({
          wishlist: w.length,
          compare: c.length,
        });
      } catch {
        /* ignore */
      }
    };

    read();

    window.addEventListener("storage", read);
    window.addEventListener("spacex:lists", read);

    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("spacex:lists", read);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInput.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || q.trim().length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);

    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/vehicles?search=${encodeURIComponent(q)}&limit=5`
        );
        const data = await res.json();
        setResults(data.vehicles || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(t);
  }, [q, searchOpen]);

  const goSearch = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!q.trim()) return;

    setSearchOpen(false);
    router.push(`/showroom?search=${encodeURIComponent(q.trim())}`);
  };

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* SOLID BLACK TOP NAVIGATION */}
      <header className="fixed top-0 left-0 right-0 z-[60] border-b border-white/10 bg-black shadow-lg transition-all duration-500">

        <div className="mx-auto flex h-[76px] max-w-[1560px] items-center justify-between gap-4 px-5 md:px-8">

          {/* LOGO */}
          <Link
            href="/"
            className="shrink-0 text-white"
            aria-label="SPACEX home"
          >
            <SpaceXLogo className="h-[30px] w-[112px] max-w-[112px] md:h-[34px] md:w-[150px] md:max-w-[150px]" />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Primary"
          >
            {DESKTOP_NAV.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children && setDrop(item.label)}
                onMouseLeave={() => setDrop(null)}
              >
                <Link
                  href={item.href}
                  onClick={() => setDrop(null)}
                  className={
                    item.label === "Contact"
                      ? "ml-2 inline-flex items-center gap-1 rounded-[10px] border border-white/50 px-5 py-2 text-[12px] font-bold tracking-[0.15em] text-white transition hover:border-white hover:bg-white hover:text-black"
                      : `relative flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium tracking-wide transition xl:px-4 ${
                          isActive(item.href)
                            ? "text-white"
                            : "text-white/70 hover:text-white"
                        }`
                  }
                >
                  {item.label}

                  {item.children && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        drop === item.label ? "rotate-180" : ""
                      }`}
                    />
                  )}

                  {isActive(item.href) && item.label !== "Contact" && (
                    <span className="absolute inset-x-3.5 -bottom-[1px] h-[2px] bg-sky-300/90" />
                  )}
                </Link>

                {/* DROPDOWN */}
                {item.children && drop === item.label && (
                  <div className="absolute left-1/2 top-full w-[320px] -translate-x-1/2 pt-3">
                    <div className="max-h-[60vh] overflow-y-auto border border-white/12 bg-[#0a0a0a]/97 p-2 shadow-[0_30px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl">
                      {item.children.map((c) => (
                        <Link
                          key={c.label}
                          href={c.href}
                          onClick={() => setDrop(null)}
                          className="group flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-white/8"
                        >
                          <span>
                            <span className="block text-[13px] text-white/85 group-hover:text-white">
                              {c.label}
                            </span>

                            {c.desc && (
                              <span className="block truncate text-[11px] text-white/40">
                                {c.desc}
                              </span>
                            )}
                          </span>

                          <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-white/0 transition-all group-hover:translate-x-0 group-hover:text-white/70" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* RIGHT SIDE ICONS */}
          <div className="flex items-center gap-1.5 md:gap-2">

            {/* SEARCH */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search vehicles"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white"
            >
              {searchOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Search className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>

            {/* WISHLIST */}
            <Link
              href="/wishlist"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white md:flex"
              aria-label="Wishlist"
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.75} />

              {counts.wishlist > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-black">
                  {counts.wishlist}
                </span>
              )}
            </Link>

            {/* COMPARE */}
            <Link
              href="/compare"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white md:flex"
              aria-label="Compare vehicles"
            >
              <GitCompareArrows
                className="h-[19px] w-[19px]"
                strokeWidth={1.75}
              />

              {counts.compare > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-black">
                  {counts.compare}
                </span>
              )}
            </Link>

            {/* ACCOUNT */}
            <Link
              href="/account"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white md:flex"
              aria-label="My account"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </Link>

            <span
              className="mx-1 hidden h-6 w-px bg-white/25 sm:block"
              aria-hidden="true"
            />

            {/* MENU BUTTON */}
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="group flex h-10 w-10 flex-col items-center justify-center gap-[7px]"
            >
              <span
                className={`block h-[1.5px] w-7 bg-white transition-all duration-500 ${
                  open
                    ? "translate-y-[8.5px] rotate-45"
                    : "group-hover:w-5"
                }`}
              />

              <span
                className={`block h-[1.5px] w-7 bg-white transition-all duration-500 ${
                  open ? "opacity-0" : ""
                }`}
              />

              <span
                className={`block h-[1.5px] w-7 bg-white transition-all duration-500 ${
                  open
                    ? "-translate-y-[8.5px] -rotate-45"
                    : "group-hover:w-5"
                }`}
              />
            </button>
          </div>
        </div>

        {/* SEARCH OVERLAY */}
        <div
          className={`overflow-hidden border-b border-white/10 bg-black/92 backdrop-blur-2xl transition-all duration-500 ${
            searchOpen
              ? "max-h-[480px] opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          <div className="mx-auto max-w-[900px] px-5 py-6 md:py-8">
            <form
              onSubmit={goSearch}
              className="flex items-center gap-3 border-b border-white/25 pb-4 focus-within:border-white/70"
            >
              <Search className="h-5 w-5 shrink-0 text-white/50" />

              <input
                ref={searchInput}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search G 63, Taycan, Ninja, Cybertruck…"
                className="w-full bg-transparent text-lg text-white outline-none placeholder:text-white/30 md:text-xl"
                aria-label="Search vehicles"
              />

              {q && (
                <button
                  type="submit"
                  className="shrink-0 bg-white px-5 py-2 text-[11px] font-bold tracking-[0.2em] text-black transition hover:bg-white/85"
                >
                  SEARCH
                </button>
              )}
            </form>

            <div className="mt-4">
              {q.trim().length >= 2 ? (
                searching ? (
                  <p className="py-4 text-sm text-white/45">
                    Searching…
                  </p>
                ) : results.length > 0 ? (
                  <ul className="divide-y divide-white/8">
                    {results.map((v) => {
                      const imgs = (v.images as string[]) ?? [];

                      return (
                        <li key={v.id}>
                          <Link
                            href={`/vehicles/${v.slug}`}
                            className="group flex items-center gap-4 py-3"
                          >
                            <span className="relative block h-12 w-20 shrink-0 overflow-hidden border border-white/10">
                              <Image
                                src={imgs[0] || "/images/hero-rocket.jpg"}
                                alt=""
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm text-white group-hover:underline">
                                {v.manufacturer} {v.name}
                              </span>

                              <span className="block text-xs text-white/45">
                                {v.year} · {v.condition}
                              </span>
                            </span>

                            <span className="shrink-0 text-sm font-bold text-white">
                              {formatUSD(v.priceUsd)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="py-4 text-sm text-white/45">
                    No matches — press Search to browse the full showroom.
                  </p>
                )
              ) : (
                <div className="flex flex-wrap items-center gap-2 py-2">
                  <span className="mr-2 text-[11px] tracking-[0.25em] text-white/40">
                    POPULAR:
                  </span>

                  {[
                    "G 63",
                    "Cybertruck",
                    "911",
                    "Model Y",
                    "Panigale",
                    "Range Rover",
                  ].map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setQ(t);
                        router.push(
                          `/showroom?search=${encodeURIComponent(t)}`
                        );
                        setSearchOpen(false);
                      }}
                      className="border border-white/20 px-4 py-1.5 text-xs text-white/70 transition hover:border-white hover:text-white"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* FULL-SCREEN MENU */}
      <div
        className={`menu-panel fixed inset-0 z-[55] flex flex-col bg-[#050505]/98 backdrop-blur-2xl ${
          open ? "open" : ""
        }`}
        aria-hidden={!open}
      >
        <div className="pointer-events-none absolute inset-0 opacity-[0.14]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-rocket.jpg"
            onError={(e) => {
              const el = e.currentTarget;
              el.onerror = null;
              el.src =
                "https://images.pexels.com/photos/7327336/pexels-photo-7327336.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";
            }}
            alt=""
            className="h-full w-full object-cover object-top"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/60 to-black" />
        </div>

        <div className="relative shrink-0 px-6 pt-24 pb-3 md:px-12">
          <SpaceXLogo className="menu-link h-[26px] w-[132px] max-w-[132px] text-white" />
        </div>

        <nav
          className="relative mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col justify-start gap-0 overflow-x-hidden overflow-y-auto overscroll-contain px-6 py-3 md:px-12 md:py-4"
          aria-label="Menu"
        >
          {DESKTOP_NAV.map((item, i) => (
            <div
              key={item.label}
              className="menu-link shrink-0"
              style={{
                transitionDelay: open ? `${0.1 + i * 0.03}s` : "0s",
              }}
            >
              {item.children ? (
                <button
                  type="button"
                  onClick={() =>
                    setDrop(drop === item.label ? null : item.label)
                  }
                  aria-expanded={drop === item.label}
                  className="group flex w-full items-baseline gap-4 py-[3px] text-left text-white/85"
                >
                  <span className="font-mono text-[10px] tracking-widest text-white/30">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span
                    className="font-display flex-1 text-[clamp(0.88rem,2.2vw,1.25rem)] uppercase"
                    style={{ letterSpacing: "0.14em" }}
                  >
                    {item.label}
                  </span>

                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      drop === item.label ? "rotate-180" : ""
                    }`}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className="group flex items-baseline gap-4 py-[3px] text-white/85"
                >
                  <span className="font-mono text-[10px] tracking-widest text-white/30">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span
                    className="font-display text-[clamp(0.88rem,2.2vw,1.25rem)] uppercase"
                    style={{ letterSpacing: "0.14em" }}
                  >
                    {item.label}
                  </span>

                  {pathname === item.href && (
                    <span className="h-px w-10 bg-white/70" />
                  )}
                </Link>
              )}

              {item.children && drop === item.label && (
                <div className="ml-10 grid gap-1 border-l border-white/15 py-2 pl-4">
                  {item.children.map((child) => (
                    <Link
                      key={child.href + child.label}
                      href={child.href}
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className="py-1.5 text-xs tracking-wide text-white/55 transition hover:text-white"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div
            className="menu-link mt-4 flex shrink-0 flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-5 text-[11px] tracking-[0.2em] text-white/50"
            style={{
              transitionDelay: open ? "0.6s" : "0s",
            }}
          >
            <span>{SITE.tagline}</span>

            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="hover:text-white"
            >
              WISHLIST ({counts.wishlist})
            </Link>

            <Link
              href="/compare"
              onClick={() => setOpen(false)}
              className="hover:text-white"
            >
              COMPARE ({counts.compare})
            </Link>

            <Link
              href="/sell"
              onClick={() => setOpen(false)}
              className="hover:text-white"
            >
              SELL YOUR VEHICLE
            </Link>

            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 hover:text-white"
            >
              <User className="h-3.5 w-3.5" />
              MY ACCOUNT
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
