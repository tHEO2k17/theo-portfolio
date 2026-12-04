import type { ReactNode } from "react";
import {
  engagementLabels,
  projectKindLabels,
  projectStatusLabels,
  type EngagementType,
  type ProjectKind,
  type ProjectStatus,
  type SkillLevel,
} from "@/lib/content/types";
import { cn } from "@/lib/utils";

export type StampTone = "solid" | "outline" | "dashed";

type StampProps = {
  tone?: StampTone;
  children: ReactNode;
  className?: string;
};

/** A bordered mono tag that declares what something is. */
export function Stamp({ tone = "outline", children, className }: StampProps) {
  return (
    <span
      className={cn(
        "stamp",
        tone === "solid" && "stamp--solid",
        tone === "dashed" && "stamp--dashed",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EngagementStamp({ type }: { type: EngagementType }) {
  return <Stamp tone="solid">{engagementLabels[type]}</Stamp>;
}

const kindTone: Record<ProjectKind, StampTone> = {
  professional: "solid",
  client: "solid",
  consulting: "solid",
  contract: "solid",
  internal: "solid",
  personal: "outline",
  experiment: "outline",
};

export function ProjectKindStamp({ kind }: { kind: ProjectKind }) {
  return <Stamp tone={kindTone[kind]}>{projectKindLabels[kind]}</Stamp>;
}

export function ProjectStatusStamp({ status }: { status: ProjectStatus }) {
  return <Stamp>{projectStatusLabels[status]}</Stamp>;
}

export function SkillLevelStamp({ level }: { level: SkillLevel }) {
  if (level === "professional") return <Stamp tone="solid">Professional</Stamp>;
  if (level === "personal") return <Stamp tone="dashed">Personal</Stamp>;
  return <Stamp tone="dashed">Developing</Stamp>;
}
