import type { ArticleNoteType } from "@/lib/writing/article-types";

export type ArticleContentBlock =
  | {
      type: "heading";
      text: string;
    }
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "list";
      style?: "bullet" | "numbered";
      items: string[];
    }
  | {
      type: "callout";
      text: string;
    }
  | {
      type: "code";
      label?: string;
      language?: string;
      code: string;
    }
  | {
      /**
       * A worked or hypothetical example, set apart so it is never read as a
       * claim about real work. `label` is shown above it, e.g.
       * "Illustrative example".
       */
      type: "note";
      label: string;
      text: string;
    }
  | {
      type: "diagram";
      /** Short caption shown above the diagram. */
      label: string;
      /**
       * What the diagram shows, in one or two sentences. Shown under the
       * diagram and used as its accessible name.
       */
      description: string;
      /** Mermaid source. */
      mermaid: string;
      /**
       * The diagram's content as ordered text, read by screen readers in
       * place of the drawing.
       */
      nodes: string[];
    };

export type ArticleReadMoreLink = {
  label: string;
  url: string;
};

export type ArticleSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  /** Narrative after diagrams/code in example sections */
  closingParagraphs?: string[];
  bullets?: string[];
  callout?: string;
  blocks?: ArticleContentBlock[];
};

export type Article = {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
  authorRole: string;
  category: string;
  noteType?: ArticleNoteType;
  tags: string[];
  featured?: boolean;
  readMore?: ArticleReadMoreLink[];
  /** Slugs of articles to suggest after this one, most relevant first. */
  related?: string[];
  sections: ArticleSection[];
};

export type ArticleSummary = Article & {
  wordCount: number;
  readingTime: string;
  url: string;
};

export type TableOfContentsItem = {
  id: string;
  title: string;
};
