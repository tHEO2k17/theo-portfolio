import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight } from "./icons";

type ArrowLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

function isExternal(href: string) {
  return /^(https?:|mailto:)/.test(href);
}

/** A bold underlined link with a drawn arrow. External links open in a new tab. */
export function ArrowLink({ href, children, className }: ArrowLinkProps) {
  if (isExternal(href)) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={cn("arrow-link", className)}
        data-external=""
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
        <ArrowUpRight size={16} />
        {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  }

  return (
    <Link href={href} className={cn("arrow-link", className)}>
      {children}
      <ArrowRight size={16} />
    </Link>
  );
}
