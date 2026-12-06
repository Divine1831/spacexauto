"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShowroom } from "@/context/ShowroomContext";
import { DEALERSHIP } from "@/lib/constants";
import {
  Search,
  Heart,
  Scale,
  Menu,
  X,
  Phone,
  MessageCircle,
  Calendar,
  Sparkles,
  ArrowRight
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const { wishlist, compareList, openViewingModal, openSearch } = useShowroom();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Vehicles", href: "/showroom" },
    { label: "Electric", href: "/showroom?category=electric" },
    { label: "Motorcycles", href: "/showroom?category=motorcycle" },
    { label: "Trucks", href: "/showroom?category=truck" },
    { label: "Financing", href: "/financing" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" }
  ];

  const isActive = (href: string) => {
    if (href === "/showroom" && pathname === "/showroom") return true;
    if (href.startsWith("/showroom?") && pathname === "/showroom") return false;
    return pathname === href;
  };

  return (
    <header className="sticky top-0 z-40 bg-black/90 backdrop-blur-xl border-b border-white/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-baseline space-x-2 group">
            <span className="spacex-wordmark text-xl sm:text-2xl font-bold text-white uppercase font-sans">
              SPACEX
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center space-x-8 text-[14px] font-medium text-white">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 transition-colors hover:text-white ${
                    active ? "text-white font-semibold" : "text-white/65"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-white rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons & Book Viewing */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Search Icon */}
            <button
              type="button"
              onClick={openSearch}
              className="p-2.5 rounded-full hover:bg-white/10 text-white transition-colors"
              title="Search luxury vehicles"
              aria-label="Search"
            >
              <Search className="w-5 h-5 stroke-[1.8]" />
            </button>

            {/* Wishlist Icon with Live Badge */}
            <Link
              href="/wishlist"
              className="relative p-2.5 rounded-full hover:bg-white/10 text-white transition-colors"
              title="Saved Vehicles"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.8]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 bg-white text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Compare Icon with Live Badge */}
            <Link
              href="/compare"
              className="relative p-2.5 rounded-full hover:bg-white/10 text-white transition-colors"
              title="Compare Vehicles (up to 3)"
              aria-label="Compare"
            >
              <Scale className="w-5 h-5 stroke-[1.8]" />
              {compareList.length > 0 && (
                <span className="absolute top-1 right-1 bg-white text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {compareList.length}
                </span>
              )}
            </Link>

            {/* Book a viewing pill button */}
            <button
              type="button"
              onClick={() => openViewingModal(null)}
              className="hidden sm:inline-flex items-center gap-2 bg-white text-black hover:bg-white/85 text-sm font-medium px-5 py-2.5 rounded-full transition-all duration-200 shadow-sm hover:shadow"
            >
              <span>Book a viewing</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden p-2.5 rounded-full hover:bg-white/10 text-white transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-out panel */}
          <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-[#090a0c] text-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-50">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <div className="flex items-baseline space-x-1.5">
                  <span className="spacex-wordmark text-lg font-bold tracking-tight text-white uppercase font-sans">
                    SPACEX
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-white/10 text-white"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Links */}
              <nav className="mt-6 flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-base font-medium text-white hover:text-white border-b border-white/10 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-white/50" />
                  </Link>
                ))}
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs tracking-wider uppercase font-semibold text-white/50 hover:text-white transition-colors"
                >
                  <span>SPACEX Admin Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </nav>
            </div>

            {/* Mobile Actions Bottom */}
            <div className="pt-6 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openViewingModal(null);
                }}
                className="w-full flex items-center justify-center gap-2 bg-white text-black py-3 rounded-xl font-medium text-sm hover:bg-white/85 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book a Private Viewing</span>
              </button>

              <a
                href={`https://wa.me/${DEALERSHIP.whatsappNumber}?text=${encodeURIComponent(
                  "Hello SPACEX! I am contacting you through your digital showroom."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-white text-black py-3 rounded-xl font-medium text-sm hover:bg-white/85 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat with Advisor on WhatsApp</span>
              </a>

              <div className="pt-2 text-center text-xs text-white/50 space-y-1">
                <p>{DEALERSHIP.address}</p>
                <p>{DEALERSHIP.openingHours}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
