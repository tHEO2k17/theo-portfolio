import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { articles } from "@/content/articles";
import {
  getArticlePlainText,
  getArticleWordCount,
  getRelatedArticles,
} from "@/lib/articles";
import { getCaseStudyProjects } from "@/lib/content";
import { STATIC_ROUTES } from "@/lib/routes";
import { MAX_DESCRIPTION_LENGTH } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { getArticleStructuredData } from "@/lib/structured-data";
import { linkTarget, stripInlineMarks, tokenizeInline } from "@/lib/text";
import { MIN_SCALE, sizeSvg } from "@/lib/writing/diagram-svg";
import type { Article, ArticleContentBlock } from "@/types/article";

type Node = Record<string, unknown>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const slugs = new Set(articles.map((article) => article.slug));

function blocksOf(article: Article): ArticleContentBlock[] {
  return article.sections.flatMap((section) => section.blocks ?? []);
}

function diagramsOf(article: Article) {
  return blocksOf(article).filter(
    (block): block is Extract<ArticleContentBlock, { type: "diagram" }> =>
      block.type === "diagram",
  );
}

/** Every piece of prose that may contain inline marks. */
function proseOf(article: Article): string[] {
  return article.sections.flatMap((section) => [
    ...(section.paragraphs ?? []),
    ...(section.bullets ?? []),
    ...(section.blocks ?? []).flatMap((block) => {
      if (block.type === "list") return block.items;
      if (
        block.type === "paragraph" ||
        block.type === "callout" ||
        block.type === "note"
      )
        return [block.text];
      return [];
    }),
  ]);
}

describe("article library", () => {
  it("keeps every published URL from before the rewrite", () => {
    const original = [
      "top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer",
      "developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional",
      "structuring-large-flutter-applications-using-clean-architecture",
      "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
      "why-technical-leadership-is-more-than-just-writing-code",
      "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
      "how-to-structure-a-react-frontend-so-ui-data-and-state-do-not-collide",
      "how-to-debug-a-production-incident-without-guessing",
      "how-to-build-offline-first-mobile-features-for-unstable-networks",
      "how-to-refactor-a-monolith-into-clearer-modules-without-breaking-everything",
      "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
      "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
      "how-to-document-engineering-decisions-so-the-team-can-move-faster",
      "how-to-use-ai-tools-in-a-software-workflow-without-losing-engineering-judgment",
      "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
    ];
    for (const slug of original) expect(slugs.has(slug), slug).toBe(true);
  });

  it("has unique slugs, titles and excerpts", () => {
    for (const key of ["slug", "title", "excerpt"] as const) {
      const values = articles.map((article) => article[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
  });

  it.each(articles.map((a) => [a.slug, a] as const))(
    "%s has search-ready metadata",
    (_slug, article) => {
      expect(article.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(article.title.length).toBeLessThanOrEqual(60);
      expect(article.excerpt.length).toBeGreaterThanOrEqual(110);
      expect(article.excerpt.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
      // Excerpts become meta descriptions: no inline marks.
      expect(stripInlineMarks(article.excerpt)).toBe(article.excerpt);
      expect(article.publishedAt).toMatch(ISO_DATE);
      expect(article.updatedAt ?? article.publishedAt).toMatch(ISO_DATE);
      expect((article.updatedAt ?? article.publishedAt) >= article.publishedAt).toBe(true);
      expect(article.tags.length).toBeGreaterThanOrEqual(3);
      expect(article.author).toBe("Theophilus Paintsil");
    },
  );

  it.each(articles.map((a) => [a.slug, a] as const))(
    "%s is a substantial, well-formed article",
    (_slug, article) => {
      expect(getArticleWordCount(article)).toBeGreaterThanOrEqual(1000);
      const ids = article.sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      for (const section of article.sections) {
        expect(section.heading.trim().length).toBeGreaterThan(0);
      }
    },
  );
});

describe("article references", () => {
  it.each(articles.map((a) => [a.slug, a] as const))(
    "%s cites at least three distinct https sources",
    (_slug, article) => {
      const links = article.readMore ?? [];
      expect(links.length).toBeGreaterThanOrEqual(3);
      expect(new Set(links.map((link) => link.url)).size).toBe(links.length);
      for (const link of links) {
        expect(link.url).toMatch(/^https:\/\//);
        expect(link.label.trim().length).toBeGreaterThan(0);
      }
    },
  );
});

describe("article diagrams", () => {
  const diagrams = articles.flatMap((article) =>
    diagramsOf(article).map((diagram) => [article.slug, diagram.label, diagram] as const),
  );

  it("gives every article at least one diagram", () => {
    for (const article of articles) {
      expect(diagramsOf(article).length, article.slug).toBeGreaterThan(0);
    }
  });

  it.each(diagrams)("%s: %s has an accessible equivalent", (_slug, _label, diagram) => {
    expect(diagram.label.trim().length).toBeGreaterThan(0);
    // The description is the visible caption and the accessible description.
    expect(diagram.description.length).toBeGreaterThanOrEqual(80);
    // The ordered node list is what a screen reader hears instead of the drawing.
    expect(diagram.nodes.length).toBeGreaterThanOrEqual(2);
    for (const node of diagram.nodes) expect(node.trim().length).toBeGreaterThan(0);
  });

  it.each(diagrams)("%s: %s uses supported Mermaid syntax", (_slug, _label, diagram) => {
    const source = diagram.mermaid;
    expect(source).toMatch(/^(flowchart (TB|TD|LR)|sequenceDiagram|stateDiagram-v2)\n/);
    // Never let a diagram switch off strict security or load its own config.
    expect(source).not.toMatch(/%%\{|securityLevel|click\s|<script|javascript:/i);
    if (source.startsWith("sequenceDiagram")) {
      // ";" and "#" break or alter sequence message text.
      const messages = source.split("\n").filter((line) => /->>|-->>|--x|->/.test(line));
      for (const line of messages) expect(line, line).not.toMatch(/[;#]/);
    }
  });
});

describe("article links", () => {
  const routes = new Set<string>([
    ...STATIC_ROUTES.map((route) => route.path),
    ...getCaseStudyProjects().map((project) => `/work/${project.slug}`),
  ]);

  it.each(articles.map((a) => [a.slug, a] as const))(
    "%s links only to pages that exist",
    (_slug, article) => {
      const links = proseOf(article)
        .flatMap(tokenizeInline)
        .filter((token) => token.kind === "link");
      for (const link of links) {
        if (link.href.startsWith("/articles/")) {
          const target = link.href.slice("/articles/".length);
          expect(slugs.has(target), link.href).toBe(true);
          expect(target, "self-link").not.toBe(article.slug);
        } else if (link.href.startsWith("/")) {
          expect(routes.has(link.href), link.href).toBe(true);
        } else {
          expect(link.href, link.href).toMatch(/^https:\/\//);
        }
      }
    },
  );

  it("links a named client to its case study, once, at the first mention", () => {
    const caseStudies = [
      { name: "Grundfos", href: "/work/grundfos-flow" },
      { name: "Juduh", href: "/work/mirrored-defense" },
    ];
    for (const article of articles) {
      const tokens = proseOf(article).flatMap(tokenizeInline);
      for (const { name, href } of caseStudies) {
        const first = tokens.findIndex((token) => token.value.includes(name));
        if (first === -1) continue;
        expect(tokens[first], `${article.slug}: first ${name}`).toMatchObject({ kind: "link", href });
        const count = tokens.filter((token) => token.kind === "link" && token.href === href).length;
        expect(count, `${article.slug}: ${href}`).toBe(1);
      }
    }
  });

  it("links every article to at least one other article in its text", () => {
    for (const article of articles) {
      const internal = proseOf(article)
        .flatMap(tokenizeInline)
        .filter((token) => token.kind === "link" && token.href.startsWith("/articles/"));
      expect(internal.length, article.slug).toBeGreaterThan(0);
    }
  });

  it("suggests related articles that exist and are not the article itself", () => {
    for (const article of articles) {
      const related = article.related ?? [];
      expect(related.length, article.slug).toBeGreaterThanOrEqual(2);
      expect(new Set(related).size).toBe(related.length);
      for (const slug of related) {
        expect(slugs.has(slug), `${article.slug} → ${slug}`).toBe(true);
        expect(slug).not.toBe(article.slug);
      }
      const suggested = getRelatedArticles(article.slug);
      expect(suggested.length).toBe(3);
      expect(suggested.map((a) => a.slug)).not.toContain(article.slug);
      // Explicit choices come first.
      expect(suggested[0].slug).toBe(related[0]);
    }
  });
});

describe("article search and sharing", () => {
  it("lists every article in the sitemap with its last content change", () => {
    const entries = new Map(sitemap().map((entry) => [entry.url, entry]));
    for (const article of articles) {
      const entry = entries.get(`${SITE_URL}/articles/${article.slug}`);
      expect(entry, article.slug).toBeDefined();
      expect(String(entry?.lastModified)).toContain(article.updatedAt ?? article.publishedAt);
    }
  });

  it("describes an article as a BlogPosting with its real dates and author", () => {
    const article = articles.find((a) => a.updatedAt && a.updatedAt !== a.publishedAt)!;
    const [posting] = getArticleStructuredData({
      title: article.title,
      description: article.excerpt,
      slug: article.slug,
      author: article.author,
      authorRole: article.authorRole,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      tags: article.tags,
      wordCount: getArticleWordCount(article),
      coverImage: `/articles/${article.slug}/opengraph-image`,
    }) as Node[];
    expect(posting["@type"]).toBe("BlogPosting");
    expect(posting.headline).toBe(article.title);
    expect(posting.description).toBe(article.excerpt);
    expect(posting.datePublished).toBe(article.publishedAt);
    expect(posting.dateModified).toBe(article.updatedAt);
    expect(posting.url).toBe(`${SITE_URL}/articles/${article.slug}`);
    expect(posting.image).toBe(`${SITE_URL}/articles/${article.slug}/opengraph-image`);
    expect(posting.wordCount).toBeGreaterThanOrEqual(1000);
  });

  it("gives screen readers and search the prose without inline mark syntax", () => {
    for (const article of articles) {
      const text = getArticlePlainText(article);
      expect(text, article.slug).not.toMatch(/\]\(\/|\]\(https:/);
    }
  });
});

describe("article accuracy guardrails", () => {
  const corpus = articles.map((article) => [article.slug, getArticlePlainText(article)] as const);

  it("never names confidential clients", () => {
    for (const [slug, text] of corpus) {
      expect(text, slug).not.toMatch(/Rainbow|\bEcho\b/);
    }
  });

  it("keeps AWS out of professional claims", () => {
    for (const [slug, text] of corpus) {
      expect(text, slug).not.toMatch(/\bAWS\b[^.]*\b(I|my)\b|\b(I|my)\b[^.]*\bAWS\b/);
    }
  });

  it("does not claim penetration testing, audits or certification", () => {
    for (const [slug, text] of corpus) {
      expect(text, slug).not.toMatch(
        /\bI (performed|conducted|led|ran) (a |the )?(penetration test|pen test|security audit|audit)/i,
      );
      expect(text, slug).not.toMatch(/\b(certified|certification) (in|as)\b/i);
    }
  });

  it("labels hypothetical scenarios as illustrative", () => {
    for (const article of articles) {
      for (const block of blocksOf(article)) {
        if (block.type === "note") {
          expect(["Illustrative example", "Trade-off", "Note"], article.slug).toContain(
            block.label,
          );
        }
        if (block.type === "code" && /incident|timeline/i.test(block.label ?? "")) {
          expect(block.label, article.slug).toMatch(/^Illustrative example/);
        }
      }
    }
  });
});

describe("inline marks", () => {
  it("splits text into plain, code and link tokens", () => {
    expect(tokenizeInline("Use `npm ci`, then read [the docs](/articles/x).")).toEqual([
      { kind: "text", value: "Use " },
      { kind: "code", value: "npm ci" },
      { kind: "text", value: ", then read " },
      { kind: "link", value: "the docs", href: "/articles/x" },
      { kind: "text", value: "." },
    ]);
  });

  it("leaves text without marks untouched", () => {
    expect(tokenizeInline("Plain text (with brackets) [not a link]")).toEqual([
      { kind: "text", value: "Plain text (with brackets) [not a link]" },
    ]);
  });

  it("strips marks to readable text", () => {
    expect(stripInlineMarks("Run `git bisect` or see [Pro Git](https://git-scm.com/book/en/v2)."))
      .toBe("Run git bisect or see Pro Git.");
  });

  it("only links to site paths, anchors and https URLs", () => {
    expect(linkTarget("/articles/x")).toBe("internal");
    expect(linkTarget("#section")).toBe("internal");
    expect(linkTarget("https://owasp.org/")).toBe("external");
    for (const unsafe of [
      "javascript:alert(1)",
      "JAVASCRIPT:alert(1)",
      "data:text/html,x",
      "//evil.example",
      "http://example.com",
      "vbscript:x",
      "https://",
    ]) {
      expect(linkTarget(unsafe), unsafe).toBeNull();
    }
    const component = readFileSync(
      join(__dirname, "..", "components/writing/inline-text.tsx"),
      "utf8",
    );
    expect(component).toContain("linkTarget(token.href)");
  });

  it("never renders article text as HTML", () => {
    const component = readFileSync(
      join(__dirname, "..", "components/writing/inline-text.tsx"),
      "utf8",
    );
    expect(component).not.toContain("dangerouslySetInnerHTML");
  });
});

describe("article page author note", () => {
  it("describes the author without assuming pronouns", () => {
    const page = readFileSync(join(__dirname, "..", "app/articles/[slug]/page.tsx"), "utf8");
    const note = page.slice(page.indexOf('id="author"'), page.indexOf("Related writing"));
    expect(note).not.toMatch(/\b(he|his|him|she|her|hers)\b/i);
  });
});

describe("diagram sizing", () => {
  const svg =
    '<svg id="m" width="100%" style="max-width: 640px;" viewBox="0 0 640.5 300"><g/></svg>';

  it("scales with the column up to its natural width and no smaller than MIN_SCALE", () => {
    const sized = sizeSvg(svg);
    expect(sized).toContain("width:100%");
    expect(sized).toContain("max-width:641px");
    expect(sized).toContain(`min-width:${Math.round(641 * MIN_SCALE)}px`);
    expect(sized).not.toContain('width="100%"');
    expect(sized).not.toContain("max-width: 640px");
  });

  it("hides the drawing itself from assistive technology", () => {
    const sized = sizeSvg(svg);
    expect(sized).toContain('aria-hidden="true"');
    expect(sized).toContain('focusable="false"');
  });

  it("falls back to full width when the SVG has no viewBox", () => {
    expect(sizeSvg("<svg><g/></svg>")).toContain("width:100%;height:auto;display:block");
  });

  it("names the diagram and only takes focus when it scrolls", () => {
    const component = readFileSync(
      join(__dirname, "..", "components/writing/article-diagram.tsx"),
      "utf8",
    );
    expect(component).toContain('role="img"');
    expect(component).toContain("aria-label={`Diagram: ${label}`}");
    expect(component).toContain("aria-describedby=");
    expect(component).toContain("tabIndex={scrollable ? 0 : undefined}");
    expect(component).toContain('securityLevel: "strict"');
  });
});
