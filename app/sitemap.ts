import type { MetadataRoute } from "next";
import { getArticleSummaries } from "@/lib/articles";
import { getCaseStudyProjects } from "@/lib/content";
import { CASE_STUDIES_LAST_MODIFIED, STATIC_ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

/** Canonical, indexable URLs only, each with the date its content changed. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
      lastModified: route.lastModified,
      changeFrequency: "monthly" as const,
      priority: route.priority,
    })),
    ...getCaseStudyProjects().map((project) => ({
      url: `${SITE_URL}/work/${project.slug}`,
      lastModified: CASE_STUDIES_LAST_MODIFIED,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...getArticleSummaries().map((article) => ({
      url: `${SITE_URL}/articles/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
