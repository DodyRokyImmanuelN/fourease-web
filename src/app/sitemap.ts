import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { SITE_URL } from "@/lib/site";
import { getArticles, getProjects } from "@/server/public-content";

/** Dibuat saat diminta, supaya portofolio dan artikel baru langsung masuk. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [projects, articles] = await Promise.all([
    getProjects(),
    getArticles(),
  ]);
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    {
      url: `${SITE_URL}/layanan/sistem-internal`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${SITE_URL}/portofolio`, changeFrequency: "weekly", priority: 0.8 },
    ...projects.map((project) => ({
      url: `${SITE_URL}/portofolio/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/artikel`, changeFrequency: "weekly", priority: 0.7 },
    ...articles.map((article) => ({
      url: `${SITE_URL}/artikel/${article.slug}`,
      lastModified: article.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: `${SITE_URL}/kebijakan-privasi`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/syarat-ketentuan`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
