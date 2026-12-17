"use client";

/** LocalStorage-backed wishlist + compare lists (client only). */

function read(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function write(key: string, slugs: string[]) {
  localStorage.setItem(key, JSON.stringify(slugs));
  window.dispatchEvent(new Event("spacex:lists"));
}

export const WISHLIST_KEY = "spacex_wishlist";
export const COMPARE_KEY = "spacex_compare";

export function getWishlist(): string[] {
  return read(WISHLIST_KEY);
}
export function getCompare(): string[] {
  return read(COMPARE_KEY);
}
export function isWishlisted(slug: string): boolean {
  return read(WISHLIST_KEY).includes(slug);
}
export function isCompared(slug: string): boolean {
  return read(COMPARE_KEY).includes(slug);
}
export function toggleWishlist(slug: string): boolean {
  const list = read(WISHLIST_KEY);
  const has = list.includes(slug);
  write(WISHLIST_KEY, has ? list.filter((s) => s !== slug) : [...list, slug]);
  return !has;
}
export function toggleCompare(slug: string): boolean {
  const list = read(COMPARE_KEY);
  const has = list.includes(slug);
  let next: string[];
  if (has) next = list.filter((s) => s !== slug);
  else next = [...list, slug].slice(-4); // max 4
  write(COMPARE_KEY, next);
  return !has;
}
export function clearCompare() {
  write(COMPARE_KEY, []);
}
