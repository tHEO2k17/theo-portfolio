import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(__dirname, "..", path), "utf8");

describe("header", () => {
  it("names the home link by its visible text, not an aria-label", () => {
    const header = read("components/site/site-header.tsx");
    const link = header.slice(header.indexOf('<Link href="/"'), header.indexOf("</Link>"));
    expect(link).toContain("TP");
    expect(link).not.toContain("aria-label");
    expect(link).not.toContain('aria-hidden="true"');
    // Visually hidden at some widths, but never removed from the accessibility tree.
    expect(link).toContain("sr-only");
    expect(link).not.toMatch(/className="[^"]*\bhidden\b/);
  });
});

describe("article code blocks", () => {
  it("can be focused, so a block that scrolls sideways can be scrolled by keyboard", () => {
    const page = read("app/articles/[slug]/page.tsx");
    const pres = page.match(/<pre\b[^>]*>/g) ?? [];
    expect(pres.length).toBeGreaterThan(0);
    for (const tag of pres) expect(tag).toContain("tabIndex={0}");
  });
});

describe("reduced motion", () => {
  const css = read("app/globals.css");
  const block = (() => {
    const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
    expect(start).toBeGreaterThan(-1);
    let depth = 0;
    for (let i = css.indexOf("{", start); i < css.length; i++) {
      if (css[i] === "{") depth++;
      if (css[i] === "}" && --depth === 0) return css.slice(start, i + 1);
    }
    return "";
  })();

  it("still cuts animations short for readers who reduce motion", () => {
    expect(block).toMatch(/animation-duration:\s*1ms\s*!important/);
    expect(block).toMatch(/animation-iteration-count:\s*1\s*!important/);
  });

  // A non-zero duration here starts a transition on every property of every
  // element (transition-property defaults to "all"). Mermaid then measured its
  // labels mid-transition and drew flowcharts on a canvas about three times too
  // large, only for readers who reduce motion.
  it("switches transitions off instead of shortening them", () => {
    const durations = [...block.matchAll(/transition-duration:\s*([^;!]+)/g)].map((m) => m[1].trim());
    expect(durations.length).toBeGreaterThan(0);
    for (const value of durations) expect(value).toMatch(/^0m?s$/);
    expect(block).not.toMatch(/transition:\s*(?!none)/);
  });
});
