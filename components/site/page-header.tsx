import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  intro?: ReactNode;
  /** Optional block under the intro: stamps, a manifest, actions. */
  children?: ReactNode;
};

/** Inner page opening: oversized title, intro offset to the right. */
export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <header className="container-x pt-14 pb-14 md:pt-20 md:pb-20">
      <div className="grid-12 gap-y-8">
        <h1 className="t-h1 col-span-4 uppercase md:col-span-10">{title}</h1>
        {intro ? (
          <div className="t-lead col-span-4 measure md:col-span-7 md:col-start-5">
            {intro}
          </div>
        ) : null}
        {children ? (
          <div className="col-span-4 md:col-span-8 md:col-start-5">
            {children}
          </div>
        ) : null}
      </div>
    </header>
  );
}
