/** Hash links from the original single-page site, mapped to current routes. */
export const LEGACY_HASH_REDIRECTS: Record<string, string> = {
  about: "/about",
  experience: "/experience",
  skills: "/engineering",
  projects: "/work",
  leadership: "/about",
  contact: "/contact",
  articles: "/articles",
  writing: "/articles",
  metrics: "/about",
  education: "/about#education",
};

export function resolveLegacyHashRedirect(hash: string): string | null {
  const key = hash.replace(/^#/, "");
  return LEGACY_HASH_REDIRECTS[key] ?? null;
}
