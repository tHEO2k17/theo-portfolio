import type {
  Article,
  ArticleContentBlock,
  ArticleReadMoreLink,
  ArticleSection,
} from "@/types/article";

/**
 * Helpers for writing articles as data.
 *
 * Prose may use two inline marks, rendered by components/writing/inline-text:
 *   `code`            inline code
 *   [label](/path)    a link; paths starting with "/" stay on this site
 * Nothing else is parsed, and no HTML is ever rendered from article text.
 *
 * House rules for article content:
 * - Claims about real work must match the professional record in
 *   lib/content (roles, dates, metrics with their original qualification).
 * - Anything hypothetical goes in `note("Illustrative example", ...)` or is
 *   introduced as an illustration in the prose. No invented incidents,
 *   clients, results or benchmarks.
 * - No confidential client detail. AWS is personal learning only. Bɔdo is in
 *   development. Security writing is practice and learning, never a claim of
 *   penetration testing, audits or certification.
 */

export type ArticleSource = Omit<Article, "sections"> & {
  sections: ArticleSection[];
};

export const p = (text: string): ArticleContentBlock => ({
  type: "paragraph",
  text,
});

export const h = (text: string): ArticleContentBlock => ({
  type: "heading",
  text,
});

export const ul = (...items: string[]): ArticleContentBlock => ({
  type: "list",
  style: "bullet",
  items,
});

export const ol = (...items: string[]): ArticleContentBlock => ({
  type: "list",
  style: "numbered",
  items,
});

export const quote = (text: string): ArticleContentBlock => ({
  type: "callout",
  text,
});

export const note = (label: string, text: string): ArticleContentBlock => ({
  type: "note",
  label,
  text,
});

export const code = (
  language: string,
  label: string,
  source: string,
): ArticleContentBlock => ({
  type: "code",
  language,
  label,
  code: source.replace(/^\n/, "").replace(/\s+$/, ""),
});

export const diagram = (input: {
  label: string;
  description: string;
  mermaid: string;
  nodes: string[];
}): ArticleContentBlock => ({
  type: "diagram",
  ...input,
  mermaid: input.mermaid.replace(/^\n/, "").replace(/\s+$/, ""),
});

export const section = (
  id: string,
  heading: string,
  ...blocks: ArticleContentBlock[]
): ArticleSection => ({ id, heading, paragraphs: [], blocks });

export const ref = (label: string, url: string): ArticleReadMoreLink => ({
  label,
  url,
});

export const AUTHOR = {
  author: "Theophilus Paintsil",
  authorRole: "Senior Software Engineer",
} as const;
