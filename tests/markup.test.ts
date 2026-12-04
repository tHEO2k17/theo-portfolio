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
