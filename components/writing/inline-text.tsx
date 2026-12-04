import Link from "next/link";
import { tokenizeInline } from "@/lib/text";

/**
 * Renders article prose with its two inline marks: `code` and [label](href).
 * Paths starting with "/" or "#" stay on the site; other links are external
 * and open in the same tab. Text is never parsed as HTML.
 */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {tokenizeInline(text).map((token, index) => {
        if (token.kind === "code") return <code key={index}>{token.value}</code>;
        if (token.kind === "link") {
          if (token.href.startsWith("/")) {
            return (
              <Link key={index} href={token.href} className="link">
                {token.value}
              </Link>
            );
          }
          return (
            <a key={index} href={token.href} className="link">
              {token.value}
            </a>
          );
        }
        return token.value;
      })}
    </>
  );
}
