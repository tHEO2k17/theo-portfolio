import type { ArticleNoteType } from "./writing/article-types";
import { articleNoteTypes, isArticleNoteType } from "./writing/article-types";

export const writingIntro = {
  title: "Writing",
  description:
    "Notes on engineering, architecture, delivery and leadership from real product work. Application security and DevSecOps write-ups join as the practice grows.",
} as const;

/** Short labels for the topic filter. */
export const writingTopicLabels = {
  "Field Notes": "Field notes",
  "Engineering Notes": "Engineering",
  "Leadership Notes": "Leadership",
  "Product Notes": "Product",
  "Architecture Notes": "Architecture",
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
