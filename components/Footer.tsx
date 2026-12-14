import Link from "next/link";
import { MapPin, Mail, Phone, Clock } from "lucide-react";
import { SITE, CATEGORIES } from "@/lib/site";
import SpaceXLogo from "./SpaceXLogo";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="mx-auto max-w-[1500px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <SpaceXLogo className="h-8 w-auto text-white" />
            <p className="mt-2 text-[11px] tracking-[0.35em] text-white/50">{SITE.tagline}</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
              A premium digital marketplace for vehicles, electric mobility and property discovery, with customer enquiries and project information.
            </p>
            <div className="mt-6 space-y-2 text-sm text-white/60">
              <p className="flex items-center gap-3"><MapPin className="h-4 w-4 shrink-0 text-white/40" /> {SITE.address}</p>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 transition hover:text-white"><Mail className="h-4 w-4 shrink-0 text-white/40" /> <span className="break-all">{SITE.email}</span></a>
              <a href="tel:+2347066202954" className="flex items-center gap-3 transition hover:text-white"><Phone className="h-4 w-4 shrink-0 text-white/40" /> {SITE.phone} · {SITE.phoneIntl}</a>
              <p className="flex items-center gap-3"><Clock className="h-4 w-4 shrink-0 text-white/40" /> {SITE.hours}</p>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-white/40">SHOWROOM</p>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li><Link href="/showroom" className="transition hover:text-white">All Vehicles</Link></li>
              {CATEGORIES.map((c) => (
                <li key={c.key}><Link href={c.href} className="transition hover:text-white">{c.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-white/40">COMPANY</p>
            <ul className="mt-5 space-y-3 text-sm text-white/75">
              <li><Link href="/about" className="transition hover:text-white">About Us</Link></li>
              <li><Link href="/financing" className="transition hover:text-white">Financing</Link></li>
              <li><Link href="/ownership" className="transition hover:text-white">Ownership Plans</Link></li>
              <li><Link href="/sell" className="transition hover:text-white">Sell Your Vehicle</Link></li>
              <li><Link href="/contact" className="transition hover:text-white">Contact</Link></li>
              <li><Link href="/compare" className="transition hover:text-white">Compare</Link></li>
              <li><Link href="/estates" className="transition hover:text-white">SPACEX Estates</Link></li>
              <li><Link href="/invest" className="transition hover:text-white">SPACEX Invest</Link></li>
              <li><Link href="/ai" className="transition hover:text-white">SPACEX AI</Link></li>
              <li><Link href="/admin/estates" className="transition hover:text-white">Estates Manager</Link></li>
              <li><Link href="/wishlist" className="transition hover:text-white">Wishlist</Link></li>
              <li><Link href="/account" className="transition hover:text-white">My Account</Link></li>
              <li><Link href="/privacy" className="transition hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="transition hover:text-white">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-white/40">MAKE YOUR NEXT MOVE</p>
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              Talk to a mobility advisor about availability, financing estimates,
              inspections and delivery — on WhatsApp within minutes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/showroom"
                className="btn-ghost-line border border-white/40 px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-white"
              >
                EXPLORE VEHICLES
              </Link>
              <Link
                href="/contact"
                className="border border-transparent bg-white px-7 py-3 text-[11px] font-semibold tracking-[0.25em] text-black transition hover:bg-white/85"
              >
                CONTACT US
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-6 rounded-2xl border border-white/10 bg-[#0b0b0b] p-6 md:grid-cols-2 md:items-center md:p-8">
          <div>
            <p className="font-display text-sm tracking-[0.15em] text-white">FRESH ARRIVALS, FIRST.</p>
            <p className="mt-2 text-sm text-white/55">New stock and premium collections — straight to your inbox.</p>
          </div>
          <NewsletterForm compact />
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-[11px] leading-relaxed text-white/35">
          <p>
            SPACEX Auto (spacexauto.ng) is an independent automotive business. It is not owned by,
            operated by, endorsed by, or affiliated with SpaceX, Inc. or any vehicle manufacturer.
            Manufacturer names and model designations are shown only to accurately identify vehicles
            offered for sale. All prices are displayed in US Dollars (USD). Sample prices are labelled
            where applicable. Financing figures are estimates and final terms depend on an approved agreement.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} SPACEX Auto. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/about" className="hover:text-white/70">About</Link>
              <Link href="/financing" className="hover:text-white/70">Financing</Link>
              <Link href="/contact" className="hover:text-white/70">Contact</Link>
              <Link href="/admin" className="hover:text-white/70">Admin</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
