import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.scoolgui.com";

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly" as const,
      priority: 1,
    },
  ];
}
