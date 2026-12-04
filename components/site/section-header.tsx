import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  id?: string;
  title: ReactNode;
  /** Supporting copy, set to the right on wide screens. */
  aside?: ReactNode;
  as?: "h2" | "h3";
  className?: string;
};

/** Large heading on the left, supporting copy dropped to the right. */
export function SectionHeader({
  id,
  title,
  aside,
  as: Heading = "h2",
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("grid-12 mb-10 gap-y-5 md:mb-14", className)}>
      <Heading
        id={id}
        className="t-h2 col-span-4 md:col-span-7 lg:col-span-6"
      >
        {title}
      </Heading>
      {aside ? (
        <div className="col-span-4 self-end md:col-span-5 md:col-start-8 lg:col-span-5 lg:col-start-8">
          {aside}
        </div>
      ) : null}
    </div>
  );
}
