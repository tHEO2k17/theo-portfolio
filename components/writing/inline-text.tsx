import Link from "next/link";
import { linkTarget, tokenizeInline } from "@/lib/text";

/**
 * Renders article prose with its two inline marks: `code` and [label](href).
 * Site paths and anchors use next/link; https links are ordinary anchors that
 * open in the same tab. Any other target renders as plain text, and text is
 * never parsed as HTML.
 */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {tokenizeInline(text).map((token, index) => {
        if (token.kind === "code") return <code key={index}>{token.value}</code>;
        if (token.kind === "link") {
          const target = linkTarget(token.href);
          if (target === "internal") {
            return (
              <Link key={index} href={token.href} className="link">
                {token.value}
              </Link>
            );
          }
          if (target === "external") {
            return (
              <a key={index} href={token.href} className="link">
                {token.value}
              </a>
            );
          }
          return token.value;
        }
        return token.value;
      })}
    </>
  );
}
