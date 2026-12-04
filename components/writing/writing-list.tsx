"use client";

import Link from "next/link";
import { useState } from "react";
import type { ArticleNoteType } from "@/lib/writing/article-types";
import { cn } from "@/lib/utils";

export type WritingListItem = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  dateLabel: string;
  readingTime: string;
  topic: ArticleNoteType;
  topicLabel: string;
};

type WritingListProps = {
  items: WritingListItem[];
  topics: { id: ArticleNoteType; label: string; count: number }[];
};

export function WritingList({ items, topics }: WritingListProps) {
  const [topic, setTopic] = useState<ArticleNoteType | "all">("all");
  const visible =
    topic === "all" ? items : items.filter((item) => item.topic === topic);

  const filters = [
    { id: "all" as const, label: "All", count: items.length },
    ...topics,
  ];

  return (
    <>
      <div
        role="group"
        aria-label="Filter by topic"
        className="flex flex-wrap gap-2"
      >
        {filters.map((filter) => {
          const active = topic === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTopic(filter.id)}
              className={cn(
                "min-h-11 cursor-pointer border-2 border-ink px-3.5 py-2 text-[0.9375rem] font-bold transition-colors duration-150",
                active ? "bg-ink text-cream" : "hover:bg-ink hover:text-cream",
              )}
            >
              {filter.label}
              <span className="t-data ml-2 align-middle">{filter.count}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "article" : "articles"}
      </p>

      <ul className="ruled mt-10">
        {visible.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/articles/${item.slug}`}
              className="grid-12 gap-y-3 py-7 no-underline transition-colors duration-150 hover:bg-ink hover:text-cream md:py-9"
            >
              <span className="t-data col-span-4 md:col-span-2 md:pl-3 md:pt-2">
                <time dateTime={item.date}>{item.dateLabel}</time>
              </span>
              <span className="col-span-4 md:col-span-7">
                <h2 className="t-h3">{item.title}</h2>
                <span className="mt-2 block measure">{item.excerpt}</span>
              </span>
              <span className="t-data col-span-4 md:col-span-3 md:pr-3 md:pt-2 md:text-right">
                {item.topicLabel} · {item.readingTime}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
