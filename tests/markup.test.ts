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
