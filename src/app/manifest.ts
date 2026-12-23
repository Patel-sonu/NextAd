import type { MetadataRoute } from "next";
import { siteConfig } from "@/src/lib/siteConfig";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — ${siteConfig.tagline}`,
    short_name: siteConfig.name,
    description:
      "Digital marketing agency in Indore offering SEO, Google Ads, Meta Ads, creative content, and lead generation.",
    start_url: "/",
    display: "standalone",
    background_color: "#030814",
    theme_color: "#071B3A",
    icons: [
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/images/nextad-favicon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
