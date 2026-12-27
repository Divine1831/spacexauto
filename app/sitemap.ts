import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/server-vehicles";

const BASE = "https://spacexauto.ng";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/showroom",
    "/tesla",
    "/estates",
    "/invest",
    "/ai",
    "/insights",
    "/cars",
    "/suvs",
    "/sports-cars",
    "/supercars",
    "/electric",
    "/motorcycles",
    "/pickups",
    "/trucks",
    "/cyber-trucks",
    "/heavy-trucks",
    "/vans",
    "/buses",
    "/classics",
    "/financing",
    "/ownership",
    "/about",
    "/contact",
    "/compare",
    "/wishlist",
    "/sell",
    "/account",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${BASE}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  let vehicleRoutes: MetadataRoute.Sitemap = [];
  try {
    const slugs = await getAllSlugs();
    vehicleRoutes = slugs.map((slug) => ({
      url: `${BASE}/vehicles/${slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));
  } catch {
    /* DB unavailable during build */
  }

  return [...staticRoutes, ...vehicleRoutes];
}
