import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
let supabaseImageHost: string | null = null;
try {
  if (supabaseUrl) supabaseImageHost = new URL(supabaseUrl).hostname;
} catch {
  supabaseImageHost = null;
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.pexels.com" },
      ...(supabaseImageHost ? [{ protocol: "https" as const, hostname: supabaseImageHost, pathname: "/storage/v1/object/**" }] : []),
    ],
  },
};

export default nextConfig;
