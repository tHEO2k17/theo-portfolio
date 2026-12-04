import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "@/components/site/icons";
import { Manifest } from "@/components/site/manifest";
import { Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import { ArticleDiagram } from "@/components/writing/article-diagram";
import { ArticleListen } from "@/components/writing/article-listen";
import { InlineText } from "@/components/writing/inline-text";
import {
  formatArticleDate,
  getAdjacentArticles,
  getArticleBySlug,
  getArticlePlainText,
  getArticleSlugs,
  getArticleWordCount,
  getReadingTime,
  getRelatedArticles,
  getTableOfContents,
} from "@/lib/articles";
import { profile } from "@/lib/content";
import { getPageSocialMetadata } from "@/lib/seo";
import { getArticleStructuredData } from "@/lib/structured-data";
import { getArticleNoteType, writingTopicLabels } from "@/lib/writing";
import type { ArticleContentBlock } from "@/types/article";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const path = `/articles/${article.slug}`;

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.tags,
    alternates: { canonical: path },
    ...getPageSocialMetadata({
      title: article.title,
      description: article.excerpt,
      path,
      type: "article",
      images: [
        {
          url: `${path}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      authors: [article.author],
    }),
  };
}

/** Display names for code block languages; plain text shows none. */
const LANGUAGE_NAMES: Record<string, string> = {
  bash: "Shell",
  dart: "Dart",
  http: "HTTP",
  js: "JavaScript",
  json: "JSON",
  markdown: "Markdown",
  sql: "SQL",
  ts: "TypeScript",
  tsx: "TSX",
  typescript: "TypeScript",
  yaml: "YAML",
};

function ContentBlock({ block }: { block: ArticleContentBlock }) {
  switch (block.type) {
    case "heading":
      return <h3>{block.text}</h3>;
    case "paragraph":
      return (
        <p>
          <InlineText text={block.text} />
        </p>
      );
    case "list": {
      const Tag = block.style === "numbered" ? "ol" : "ul";
      return (
        <Tag
          className={
            block.style === "numbered"
              ? "grid list-decimal gap-2 pl-6"
              : "list-square"
          }
        >
          {block.items.map((item) => (
            <li key={item}>
              <InlineText text={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "callout":
      return (
        <blockquote>
          <InlineText text={block.text} />
        </blockquote>
      );
    case "note":
      return (
        <aside className="article-note" aria-label={block.label}>
          <span className="article-note-label">{block.label}</span>
          <InlineText text={block.text} />
        </aside>
      );
    case "diagram":
      return (
        <ArticleDiagram
          label={block.label}
          description={block.description}
          nodes={block.nodes}
          mermaid={block.mermaid}
          className="my-8"
        />
      );
    case "code": {
      const language = block.language
        ? LANGUAGE_NAMES[block.language]
        : undefined;
      return (
        <figure>
          {block.label || language ? (
            <figcaption>
              {block.label}
              {block.label && language ? " · " : null}
              {language}
            </figcaption>
          ) : null}
          {/* Long lines scroll sideways on phones. tabIndex lets keyboard
              users focus the block and scroll it with the arrow keys
              (WCAG 2.1.1); the global :focus-visible ring shows where they are. */}
          <pre tabIndex={0}>
            <code>{block.code}</code>
          </pre>
        </figure>
      );
    }
    default:
      return null;
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const toc = getTableOfContents(article);
  const readingTime = getReadingTime(article);
  const wordCount = getArticleWordCount(article);
  const { previous, next } = getAdjacentArticles(slug);
  const related = getRelatedArticles(slug);
  const updated =
    article.updatedAt && article.updatedAt !== article.publishedAt
      ? article.updatedAt
      : null;
  const topic = writingTopicLabels[getArticleNoteType(article)];

  const structuredData = getArticleStructuredData({
    title: article.title,
    description: article.excerpt,
    slug: article.slug,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    tags: article.tags,
    wordCount,
    coverImage: `/articles/${article.slug}/opengraph-image`,
  });

  return (
    <>
      <StructuredData data={structuredData} />
      <article>
        <header className="container-x pt-10 pb-12 md:pt-14 md:pb-16">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 font-bold no-underline hover:underline"
          >
            <ArrowLeft size={16} />
            All writing
          </Link>

          <div className="grid-12 mt-10 gap-y-8">
            <div className="col-span-4 md:col-span-9">
              <h1 className="t-h1">{article.title}</h1>
              <p className="t-lead mt-6 measure">{article.subtitle}</p>
            </div>
          </div>

          <div className="grid-12 mt-10 gap-y-6">
            <Manifest
              className="col-span-4 md:col-span-6"
              rows={[
                {
                  label: "Published",
                  value: (
                    <time dateTime={article.publishedAt}>
                      {formatArticleDate(article.publishedAt)}
                    </time>
                  ),
                },
                ...(updated
                  ? [
                      {
                        label: "Updated",
                        value: (
                          <time dateTime={updated}>
                            {formatArticleDate(updated)}
                          </time>
                        ),
                      },
                    ]
                  : []),
                { label: "Topic", value: <Stamp tone="solid">{topic}</Stamp> },
                { label: "Reading", value: readingTime },
                { label: "Tags", value: article.tags.join(", ") },
              ]}
            />
            <div className="col-span-4 self-end md:col-span-5 md:col-start-8 md:justify-self-end">
              <ArticleListen plainText={getArticlePlainText(article)} />
            </div>
          </div>
        </header>

        <div className="container-x pb-20">
          <div className="grid-12 gap-y-10 border-t-3 border-ink pt-12 md:pt-16">
            {toc.length > 2 ? (
              <nav
                aria-label="Contents"
                className="no-print col-span-4 md:col-span-3"
              >
                <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
                  <details className="group md:hidden">
                    <summary className="cursor-pointer border-3 border-ink px-4 py-3 font-[750]">
                      Contents
                    </summary>
                    <ol className="grid gap-1 border-x-3 border-b-3 border-ink p-4 t-small">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="link inline-block py-1"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </details>
                  <div className="hidden md:block">
                    <p className="t-data font-bold">Contents</p>
                    <ol className="ruled mt-3 t-small">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="block py-2 no-underline transition-colors duration-150 hover:bg-ink hover:px-2 hover:text-cream"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </nav>
            ) : null}

            <div
              className={
                toc.length > 2
                  ? "prose col-span-4 md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-5"
                  : "prose col-span-4 md:col-span-8 md:col-start-3"
              }
            >
              {article.sections.map((section) => (
                <section key={section.id} id={section.id} className="measure">
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>
                      <InlineText text={paragraph} />
                    </p>
                  ))}
                  {section.bullets ? (
                    <ul className="list-square mt-4">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>
                          <InlineText text={bullet} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {section.blocks?.map((block, index) => (
                    <ContentBlock
                      key={`${section.id}-${index}`}
                      block={block}
                    />
                  ))}
                  {section.closingParagraphs?.map((paragraph) => (
                    <p key={paragraph} className="font-semibold">
                      {paragraph}
                    </p>
                  ))}
                  {section.callout ? (
                    <blockquote>{section.callout}</blockquote>
                  ) : null}
                </section>
              ))}

              {article.readMore?.length ? (
                <section aria-labelledby="references" className="measure">
                  <h2 id="references">References</h2>
                  <ul className="list-square">
                    {article.readMore.map((link) => (
                      <li key={link.url}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link"
                        >
                          {link.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section aria-labelledby="author" className="measure">
                <h2 id="author" className="sr-only">
                  About the author
                </h2>
                <div className="border-t-3 border-ink pt-6">
                  <p className="t-small">
                    <span className="font-bold">{article.author}</span> is a
                    senior software engineer in {profile.location} with 8+
                    years of experience building web, mobile and cloud
                    systems, developing deeper expertise in application
                    security and secure software delivery. Examples marked as
                    illustrative are hypothetical. Statements about the
                    author&apos;s own work match{" "}
                    <Link href="/experience" className="link">
                      the professional record
                    </Link>
                    . More{" "}
                    <Link href="/about" className="link">
                      about Theophilus
                    </Link>
                    .
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section
            aria-labelledby="related-title"
            className="no-print container-x pb-16"
          >
            <h2 id="related-title" className="t-h2 border-t-3 border-ink pt-10">
              Related writing
            </h2>
            <ul className="ruled mt-6">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/articles/${item.slug}`}
                    className="grid-12 gap-y-2 py-6 no-underline transition-colors duration-150 hover:bg-ink hover:text-cream"
                  >
                    <span className="col-span-4 md:col-span-8 md:pl-3">
                      <span className="t-h3 block">{item.title}</span>
                      <span className="mt-2 block measure">{item.excerpt}</span>
                    </span>
                    <span className="t-data col-span-4 md:col-span-4 md:pr-3 md:text-right">
                      {writingTopicLabels[getArticleNoteType(item)]} ·{" "}
                      {item.readingTime}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <nav
          aria-label="More writing"
          className="no-print container-x grid gap-6 pb-24 md:grid-cols-2"
        >
          {previous ? (
            <Link
              href={`/articles/${previous.slug}`}
              className="frame frame-link p-5 md:p-6"
            >
              <span className="t-h3 flex items-start gap-3">
                <ArrowLeft size={22} className="mt-1 flex-none" />
                <span>
                  <span className="sr-only">Older article: </span>
                  {previous.title}
                </span>
              </span>
            </Link>
          ) : (
            <span className="hidden md:block" />
          )}
          {next ? (
            <Link
              href={`/articles/${next.slug}`}
              className="frame frame-link p-5 text-right md:p-6"
            >
              <span className="t-h3 flex items-start justify-end gap-3">
                <span>
                  <span className="sr-only">Newer article: </span>
                  {next.title}
                </span>
                <ArrowRight size={22} className="mt-1 flex-none" />
              </span>
            </Link>
          ) : null}
        </nav>
      </article>
    </>
  );
}
