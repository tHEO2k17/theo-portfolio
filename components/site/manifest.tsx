import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ManifestRow = {
  label: string;
  value: ReactNode;
};

/** A ruled list of labelled facts. Rows with an empty value are skipped. */
export function Manifest({
  rows,
  className,
}: {
  rows: ManifestRow[];
  className?: string;
}) {
  const visible = rows.filter(
    (row) => row.value !== null && row.value !== undefined && row.value !== "",
  );

  if (visible.length === 0) return null;

  return (
    <dl className={cn("manifest", className)}>
      {visible.map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
