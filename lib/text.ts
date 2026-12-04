export function truncateWords(text: string, maxWords: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) {
    return text.trim();
  }

  return `${words.slice(0, maxWords).join(" ")}…`;
}

export function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Inline marks used in article prose: `code` and [label](href).
 * One token at a time, left to right; anything else is plain text.
 */
export const INLINE_MARK = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

export type InlineToken =
  | { kind: "text"; value: string }
  | { kind: "code"; value: string }
  | { kind: "link"; value: string; href: string };

export function tokenizeInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_MARK)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ kind: "text", value: text.slice(last, index) });
    if (match[1] !== undefined) tokens.push({ kind: "code", value: match[1] });
    else tokens.push({ kind: "link", value: match[2], href: match[3] });
    last = index + match[0].length;
  }
  if (last < text.length) tokens.push({ kind: "text", value: text.slice(last) });
  return tokens;
}

/** Article prose with the inline marks removed: for counts, speech and meta. */
export function stripInlineMarks(text: string) {
  return tokenizeInline(text)
    .map((token) => token.value)
    .join("");
}

/**
 * Where an inline link in article prose may point: a path on this site, an
 * in-page anchor or an https URL. Anything else, such as `javascript:` or a
 * protocol-relative `//host`, is rendered as plain text instead of a link.
 */
export function linkTarget(href: string): "internal" | "external" | null {
  if (href.startsWith("/") && !href.startsWith("//")) return "internal";
  if (href.startsWith("#")) return "internal";
  if (/^https:\/\/[^\s/]/.test(href)) return "external";
  return null;
}
