import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Page not found",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="container-x py-20 md:py-32">
      <p className="t-display" aria-hidden="true">
        404
      </p>
      <h1 className="t-h2 mt-8">This page does not exist</h1>
      <p className="t-lead mt-4 measure">
        The link may be old: the site was reorganised. Try one of these.
      </p>
      <div className="mt-10 flex flex-wrap gap-5">
        <Link href="/" className="btn btn-primary">
          Home
          <ArrowRight size={18} />
        </Link>
        <Link href="/work" className="btn btn-secondary">
          Work
        </Link>
        <Link href="/articles" className="btn btn-secondary">
          Writing
        </Link>
      </div>
    </section>
  );
}
