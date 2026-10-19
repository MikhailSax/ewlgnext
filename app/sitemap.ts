import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/services`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    ...services.map((s) => ({
      url: `${siteUrl}/services/${s.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${siteUrl}/incoterms`, lastModified, changeFrequency: "yearly", priority: 0.6 },
    { url: `${siteUrl}/wechat`, lastModified, changeFrequency: "yearly", priority: 0.4 },
  ];
}
