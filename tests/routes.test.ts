import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getArticles } from "@/lib/articles";
import { getCaseStudyProjects } from "@/lib/content";
import { LEGACY_HASH_REDIRECTS } from "@/lib/legacy-hash-redirect";
import { contactNav, primaryNav } from "@/lib/navigation";
import { STATIC_ROUTES } from "@/lib/routes";

const root = join(__dirname, "..");
const routePaths: string[] = STATIC_ROUTES.map((route) => route.path);

function pageFileFor(path: string) {
  return join(root, "app", path === "/" ? "" : path, "page.tsx");
}

describe("routes", () => {
  it("has a page file for every static route", () => {
    for (const path of routePaths) {
      expect(existsSync(pageFileFor(path)), path).toBe(true);
    }
  });

  it("points every navigation link at a real route", () => {
    for (const item of [...primaryNav, contactNav]) {
      expect(routePaths).toContain(item.href);
    }
  });

  it("redirects legacy hash links to real routes", () => {
    for (const target of Object.values(LEGACY_HASH_REDIRECTS)) {
      expect(routePaths).toContain(target.split("#")[0]);
    }
  });

  it("redirects retired routes instead of returning 404", () => {
    const config = readFileSync(join(root, "next.config.mjs"), "utf8");
    for (const retired of ["/practice", "/process"]) {
      expect(config).toContain(`source: "${retired}"`);
    }
  });

  it("has unique article slugs and valid dates", () => {
    const articles = getArticles();
    expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length);
    for (const article of articles) {
      expect(Number.isNaN(Date.parse(article.publishedAt))).toBe(false);
      expect(article.sections.length).toBeGreaterThan(0);
    }
  });

  it("has at least one case study", () => {
    expect(getCaseStudyProjects().length).toBeGreaterThan(0);
  });
});

describe("Netlify form", () => {
  it("keeps the detection form in sync with the React form fields", () => {
    const html = readFileSync(join(root, "public/__forms.html"), "utf8");
    const component = readFileSync(
      join(root, "components/contact/contact-form.tsx"),
      "utf8",
    );
    for (const field of ["name", "email", "organisation", "enquiry", "message", "bot-field"]) {
      expect(html).toContain(`name="${field}"`);
      expect(component).toContain(`name="${field}"`);
    }
    expect(html).toContain('netlify-honeypot="bot-field"');
  });
});
