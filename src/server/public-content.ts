import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  getPublishedArticle,
  listPublishedArticles,
  type PublicArticle,
  type PublicArticleCard,
} from "@/content/articles";
import { listPublishedFaqs } from "@/content/faqs";
import { LEGAL_PAGES, currentVersion, type LegalSlug } from "@/content/pages";
import { listPublishedProjects, type PublicProject } from "@/content/projects";
import faqSeed from "@/content/seed/faq.json";
import { SEED_PROJECTS } from "@/content/seed/portfolio";
import type { Doc } from "@/content/doc";
import { getDb } from "@/server/db";

/**
 * Data untuk halaman publik. Hasilnya disimpan di cache server dan diperbarui
 * seketika saat konten diubah di admin (lewat tag). Kalau database tidak bisa
 * dibaca, dipakai konten bawaan supaya website tetap tampil, dan cache hanya
 * berlaku beberapa detik supaya cepat kembali ke data asli.
 *
 * Pemanggil harus `await connection()` lebih dulu, supaya data ini dibaca saat
 * ada pengunjung (bukan saat build, ketika database tidak tersedia).
 */
export const TAGS = {
  projects: "projects",
  articles: "articles",
  faqs: "faqs",
  page: (slug: LegalSlug) => `page:${slug}`,
};

function warn(what: string, error: unknown) {
  console.warn(
    `[konten] ${what} dari database gagal, pakai konten bawaan:`,
    error instanceof Error ? error.message : error,
  );
}

export const FALLBACK_PROJECTS: PublicProject[] = SEED_PROJECTS.map((seed) => ({
  slug: seed.slug,
  title: seed.title,
  summary: seed.summary,
  category: seed.category,
  industry: seed.industry,
  projectType: seed.projectType,
  year: seed.year,
  isConcept: false,
  challenge: "",
  solution: "",
  features: seed.features,
  featured: true,
  onHome: false,
  cover: {
    url: `/portofolio/${seed.image.file}`,
    alt: seed.image.alt,
    width: 1600,
    height: 1000,
  },
  gallery: [],
}));

export async function getProjects(): Promise<PublicProject[]> {
  "use cache";
  cacheTag(TAGS.projects);
  try {
    const projects = await listPublishedProjects(getDb());
    cacheLife("hours");
    // Belum ada proyek terbit: tampilkan portofolio awal supaya halaman tidak kosong.
    return projects.length > 0 ? projects : FALLBACK_PROJECTS;
  } catch (error) {
    warn("Portofolio", error);
    cacheLife("seconds");
    return FALLBACK_PROJECTS;
  }
}

export async function getProject(slug: string): Promise<PublicProject | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function getArticles(): Promise<PublicArticleCard[]> {
  "use cache";
  cacheTag(TAGS.articles);
  try {
    const articles = await listPublishedArticles(getDb());
    cacheLife("hours");
    return articles;
  } catch (error) {
    warn("Artikel", error);
    cacheLife("seconds");
    return [];
  }
}

export async function getArticle(slug: string): Promise<PublicArticle | null> {
  "use cache";
  cacheTag(TAGS.articles);
  try {
    const article = await getPublishedArticle(getDb(), slug);
    cacheLife("hours");
    return article;
  } catch (error) {
    warn("Artikel", error);
    cacheLife("seconds");
    return null;
  }
}

export async function getFaqs(): Promise<
  { question: string; answer: string }[]
> {
  "use cache";
  cacheTag(TAGS.faqs);
  try {
    const faqs = await listPublishedFaqs(getDb());
    cacheLife("hours");
    return faqs;
  } catch (error) {
    warn("FAQ", error);
    cacheLife("seconds");
    return faqSeed;
  }
}

export async function getLegalPage(
  slug: LegalSlug,
): Promise<{ title: string; content: Doc; updatedAt: Date }> {
  "use cache";
  cacheTag(TAGS.page(slug));
  const page = LEGAL_PAGES[slug];
  try {
    const version = await currentVersion(getDb(), slug);
    cacheLife("hours");
    if (version)
      return {
        title: page.title,
        content: version.content,
        updatedAt: version.createdAt,
      };
  } catch (error) {
    warn(page.title, error);
    cacheLife("seconds");
  }
  return {
    title: page.title,
    content: page.seed.doc as Doc,
    updatedAt: page.seedDate,
  };
}

/** "19 Desember 2026" dalam zona waktu WIB. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}
