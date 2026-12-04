/**
 * Every top-level route the site serves. Used by the sitemap and tests.
 *
 * `lastModified` is the date the page's content last changed in a way a reader
 * would notice. Update it by hand with the content; never set it to the build
 * time, or every deploy tells search engines that every page changed.
 */
export const STATIC_ROUTES = [
  { path: "/", priority: 1, lastModified: "2026-12-04" },
  { path: "/about", priority: 0.8, lastModified: "2026-12-04" },
  { path: "/experience", priority: 0.9, lastModified: "2026-12-04" },
  { path: "/work", priority: 0.9, lastModified: "2026-12-04" },
  { path: "/services", priority: 0.9, lastModified: "2026-12-04" },
  { path: "/security", priority: 0.9, lastModified: "2026-12-04" },
  { path: "/engineering", priority: 0.8, lastModified: "2026-12-04" },
  { path: "/articles", priority: 0.8, lastModified: "2026-12-04" },
  { path: "/contact", priority: 0.7, lastModified: "2026-12-04" },
] as const;

/** Case studies share one content date until they are edited individually. */
export const CASE_STUDIES_LAST_MODIFIED = "2026-12-04";
