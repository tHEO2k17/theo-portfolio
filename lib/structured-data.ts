import { OG_IMAGE_PATH } from "./seo";
import { profile } from "./content/profile";
import {
  HOME_URL,
  PERSON_DESCRIPTION,
  PERSON_ID,
  PERSON_JOB_TITLE,
  PERSON_SAME_AS,
  SITE_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_DESCRIPTION,
} from "./site";
import { writingIntro } from "./writing";

type BreadcrumbItem = {
  name: string;
  path: string;
};

type WebPageSchemaInput = {
  title: string;
  description: string;
  path: string;
  breadcrumbs?: BreadcrumbItem[];
};

function absoluteUrl(path: string) {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE_NAME,
    jobTitle: PERSON_JOB_TITLE,
    url: HOME_URL,
    image: `${SITE_URL}/theophilus-portrait.jpg`,
    sameAs: [...PERSON_SAME_AS],
    description: PERSON_DESCRIPTION,
    // City and country only: there is no office or business address.
    homeLocation: {
      "@type": "Place",
      name: profile.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Accra",
        addressCountry: "GH",
      },
    },
    knowsAbout: [
      "Software engineering",
      "Frontend engineering",
      "Full-stack development",
      "Cross-platform mobile development",
      "Cloud infrastructure",
      "Technical leadership",
      "Application security",
      "DevSecOps",
    ],
  };
}

/** A reference to the one Person node, for authors and providers. */
export const personRef = { "@id": PERSON_ID, name: SITE_NAME, url: HOME_URL };

/**
 * About is the profile page: Google reads ProfilePage with the Person as its
 * main entity. Only the About page carries it, so there is one profile URL.
 */
export function getProfilePageStructuredData({
  description,
  path,
  dateModified,
}: {
  description: string;
  path: string;
  dateModified: string;
}) {
  const url = absoluteUrl(path);
  return [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${url}#webpage`,
      url,
      name: `About ${SITE_NAME}`,
      description,
      dateModified,
      isPartOf: { "@id": SITE_ID },
      inLanguage: "en",
      mainEntity: getPersonSchema(),
    },
    getBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "About", path },
    ]),
  ];
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: SITE_NAME,
    url: HOME_URL,
    description: WEBSITE_DESCRIPTION,
    publisher: { "@id": PERSON_ID },
    inLanguage: "en",
  };
}

export function getHomeStructuredData() {
  return [getPersonSchema(), getWebSiteSchema()];
}

export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function getWebPageSchema({
  title,
  description,
  path,
  breadcrumbs,
}: WebPageSchemaInput) {
  const url = absoluteUrl(path);
  const graph: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": SITE_ID },
      about: { "@id": PERSON_ID },
      inLanguage: "en",
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push(getBreadcrumbSchema(breadcrumbs));
  }

  return graph;
}

type ArticleSchemaInput = {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  wordCount: number;
  coverImage?: string;
};

export function getArticleStructuredData({
  title,
  description,
  slug,
  publishedAt,
  updatedAt,
  tags,
  wordCount,
  coverImage,
}: ArticleSchemaInput) {
  const url = absoluteUrl(`/articles/${slug}`);
  const image = coverImage
    ? absoluteUrl(coverImage)
    : `${SITE_URL}${OG_IMAGE_PATH}`;

  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description,
      // The page carries the full Person node below; the author points to it
      // rather than restating a name or job title that could drift from it.
      author: { "@type": "Person", ...personRef },
      datePublished: publishedAt,
      dateModified: updatedAt ?? publishedAt,
      mainEntityOfPage: url,
      url,
      image,
      keywords: tags,
      wordCount,
      publisher: { "@type": "Person", ...personRef },
      isPartOf: { "@id": SITE_ID },
      inLanguage: "en",
    },
    getPersonSchema(),
    getBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Writing", path: "/articles" },
      { name: title, path: `/articles/${slug}` },
    ]),
  ];
}

export function getArticlesIndexStructuredData() {
  return getWebPageSchema({
    title: "Writing",
    description: writingIntro.description,
    path: "/articles",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Writing", path: "/articles" },
    ],
  });
}

/**
 * Services as schema.org Service items offered by the Person. Not
 * ProfessionalService: that is a LocalBusiness type and expects a business
 * address, which does not exist.
 */
export function getServicesStructuredData({
  title,
  description,
  path,
  services,
}: {
  title: string;
  description: string;
  path: string;
  services: { id: string; title: string; problem: string; offer: string[] }[];
}) {
  const url = absoluteUrl(path);
  return [
    ...getWebPageSchema({
      title,
      description,
      path,
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Services", path },
      ],
    }),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${url}#services`,
      name: title,
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Service",
          "@id": `${url}#${service.id}`,
          name: service.title,
          description: `${service.problem} ${service.offer.join(". ")}.`,
          provider: { "@type": "Person", ...personRef },
          url: `${url}#${service.id}`,
        },
      })),
    },
  ];
}
