import Link from "next/link";
import { getArticleSummaries } from "@/lib/articles";
import { cn } from "@/lib/utils";
import { getArticleNoteType, writingTopicLabels } from "@/lib/writing";

type WritingLinksProps = {
  /** Article slugs, in the order to show them. Unknown slugs are skipped. */
  slugs: readonly string[];
  className?: string;
};

/** A ruled list of articles: title, topic and reading time. Light grounds only. */
export function WritingLinks({ slugs, className }: WritingLinksProps) {
  const all = getArticleSummaries();
  const items = slugs.flatMap((slug) => {
    const article = all.find((entry) => entry.slug === slug);
    return article ? [article] : [];
  });
  if (items.length === 0) return null;

  return (
    <ul className={cn("ruled", className)}>
      {items.map((article) => (
        <li key={article.slug}>
          <Link
            href={`/articles/${article.slug}`}
            className="flex flex-col gap-1 py-4 no-underline transition-colors duration-150 hover:bg-ink hover:text-cream md:flex-row md:items-baseline md:justify-between md:gap-8 md:px-3"
          >
            <span className="font-[750]">{article.title}</span>
            <span className="t-data shrink-0">
              {writingTopicLabels[getArticleNoteType(article)]} ·{" "}
              {article.readingTime}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
