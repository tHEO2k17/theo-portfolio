import { PageHeader } from "@/components/site/page-header";
import { WritingList } from "@/components/writing/writing-list";
import { StructuredData } from "@/components/structured-data";
import { formatArticleDate, getArticleSummaries } from "@/lib/articles";
import { getPageMetadata } from "@/lib/seo";
import { getArticlesIndexStructuredData } from "@/lib/structured-data";
import {
  getArticleNoteType,
  writingIntro,
  writingTopicLabels,
  writingTopics,
} from "@/lib/writing";

export const metadata = getPageMetadata({
  title: "Writing on Software Engineering and Delivery",
  description: writingIntro.description,
  path: "/articles",
});

export default function ArticlesPage() {
  const articles = getArticleSummaries();
  const items = articles.map((article) => {
    const topic = getArticleNoteType(article);
    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      date: article.publishedAt,
      dateLabel: formatArticleDate(article.publishedAt),
      readingTime: article.readingTime,
      topic,
      topicLabel: writingTopicLabels[topic],
    };
  });

  const topics = writingTopics
    .map((id) => ({
      id,
      label: writingTopicLabels[id],
      count: items.filter((item) => item.topic === id).length,
    }))
    .filter((topic) => topic.count > 0);

  return (
    <>
      <StructuredData data={getArticlesIndexStructuredData()} />
      <PageHeader title="Writing" intro={<p>{writingIntro.description}</p>} />
      <section aria-label="Articles" className="container-x pb-24 md:pb-32">
        <WritingList items={items} topics={topics} />
      </section>
    </>
  );
}
