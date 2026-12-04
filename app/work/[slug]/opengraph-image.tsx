import { getCaseStudyProjects, getProjectBySlug } from "@/lib/content";
import { projectKindLabels } from "@/lib/content/types";
import { OG_CONTENT_TYPE, OG_SIZE, renderTitleCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Case study by Theophilus Paintsil";

export function generateStaticParams() {
  return getCaseStudyProjects().map((project) => ({ slug: project.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return renderTitleCard({
    label: project
      ? `Case study · ${projectKindLabels[project.kind]}`
      : "Case study",
    title: project?.title ?? "Case study",
    detail: project?.role
      ? `${project.role}${project.organisation ? ` · ${project.organisation}` : ""}`
      : undefined,
  });
}
