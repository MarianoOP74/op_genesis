import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/intake/`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${site.url}/stat/`, changeFrequency: "yearly", priority: 0.8 }
  ];
}
