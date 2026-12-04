import { getExperienceById } from "./experience";
import { getProjectBySlug } from "./projects";

/**
 * Where a piece of evidence points: a project (its case study, or its row on
 * /work) before a role (its row on /experience). Null when neither resolves.
 */
export function getRecordLink(record: {
  experienceId?: string;
  projectSlug?: string;
}): { href: string; label: string } | null {
  if (record.projectSlug) {
    const project = getProjectBySlug(record.projectSlug);
    if (project) {
      return project.caseStudy
        ? { href: `/work/${project.slug}`, label: `${project.title} case study` }
        : { href: `/work#${project.slug}`, label: project.title };
    }
  }
  if (record.experienceId) {
    const entry = getExperienceById(record.experienceId);
    if (entry) {
      return { href: `/experience#${entry.id}`, label: `${entry.company} role` };
    }
  }
  return null;
}
