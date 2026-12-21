import type { MetadataRoute } from "next";
import { getAllDrops } from "@/lib/drops";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const drops = getAllDrops();
  const now = new Date();
  const latestDropDate = drops[0]?.publishedAt
    ? new Date(drops[0].publishedAt)
    : now;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: latestDropDate,
      changeFrequency: "daily",
      priority: 1,
      images: [`${SITE_URL}/images/og-cover.jpg`],
    },
    {
      url: `${SITE_URL}/stack/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/disclosure/`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/privacy/`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms/`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const dropRoutes: MetadataRoute.Sitemap = drops.map((drop) => ({
    url: `${SITE_URL}/drops/${drop.slug}/`,
    lastModified: new Date(drop.publishedAt),
    changeFrequency: "weekly",
    priority: 0.9,
    images: [`${SITE_URL}${drop.imageUrl}`],
  }));

  return [...staticRoutes, ...dropRoutes];
}
