import { getArticleBySlug, getArticleSlugs } from "@/lib/articles";
import { OG_CONTENT_TYPE, OG_SIZE, renderTitleCard } from "@/lib/og";
import { getArticleNoteType, writingTopicLabels } from "@/lib/writing";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Article by Theophilus Paintsil";

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  return renderTitleCard({
    label: article
      ? `Writing · ${writingTopicLabels[getArticleNoteType(article)]}`
      : "Writing",
    title: article?.title ?? "Writing",
  });
}
