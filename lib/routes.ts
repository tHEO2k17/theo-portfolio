/** Every top-level route the site serves. Used by the sitemap and tests. */
export const STATIC_ROUTES = [
  { path: "/", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/experience", priority: 0.9 },
  { path: "/work", priority: 0.9 },
  { path: "/security", priority: 0.9 },
  { path: "/engineering", priority: 0.8 },
  { path: "/articles", priority: 0.8 },
  { path: "/contact", priority: 0.7 },
] as const;
