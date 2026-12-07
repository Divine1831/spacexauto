import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SPACEX Auto — The Future of Mobility",
    short_name: "SPACEX Auto",
    description:
      "Premium automotive marketplace: luxury cars, electric vehicles, motorcycles, trucks and cyber trucks. Drive beyond limits.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    icons: [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
