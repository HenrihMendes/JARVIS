import type { MetadataRoute } from "next";
import { brand } from "@/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.shortName,
    description: `${brand.segment} em ${brand.city}, ${brand.state}.`,
    start_url: "/",
    display: "standalone",
    background_color: brand.theme.paper,
    theme_color: brand.theme.ink,
    lang: "pt-BR",
    icons: [
      { src: brand.assets.icon192, sizes: "192x192", type: "image/png" },
      { src: brand.assets.icon512, sizes: "512x512", type: "image/png" },
    ],
  };
}
