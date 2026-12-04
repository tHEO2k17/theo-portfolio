import type { ArticleNoteType } from "./writing/article-types";
import { articleNoteTypes, isArticleNoteType } from "./writing/article-types";

export const writingIntro = {
  title: "Writing",
  description:
    "Articles on software architecture, delivery, cloud and DevSecOps, with diagrams and code, drawn from product work in fintech, IoT and SaaS.",
} as const;

/** Short labels for the topic filter. */
export const writingTopicLabels = {
  "Field Notes": "Field notes",
  "Engineering Notes": "Engineering",
  "Leadership Notes": "Leadership",
  "Product Notes": "Product",
  "Architecture Notes": "Architecture",
  "Security Notes": "Security",
} as const satisfies Record<ArticleNoteType, string>;

export const writingTopics = articleNoteTypes;

export function getArticleNoteType(article: {
  noteType?: ArticleNoteType;
  category: string;
}): ArticleNoteType {
  if (article.noteType) return article.noteType;
  if (isArticleNoteType(article.category)) return article.category;
  return "Engineering Notes";
}
