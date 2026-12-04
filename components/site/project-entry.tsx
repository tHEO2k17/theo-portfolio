import Link from "next/link";
import { getExperienceById } from "@/lib/content/experience";
import type { Project } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ArrowLink } from "./arrow-link";
import { ArrowRight } from "./icons";
import { ProjectKindStamp, ProjectStatusStamp } from "./stamp";

type ProjectEntryProps = {
  project: Project;
  size?: "large" | "regular";
  headingLevel?: "h2" | "h3";
  className?: string;
  /** Anchor id, so other pages can link to the entry. */
  id?: string;
};

/**
 * A project declared like a manifest entry: what it was, the role, the stack.
 * Projects with a case study link to it as a whole; others link out to the
 * live product when one exists.
 */
export function ProjectEntry({
  project,
  size = "regular",
  headingLevel: Heading = "h3",
  className,
  id,
}: ProjectEntryProps) {
  const experience = project.experienceId
    ? getExperienceById(project.experienceId)
    : undefined;
  // Role dates stand in for project dates only when the project was the whole
  // engagement (a consultancy or contract). Otherwise they would imply
  // project dates that are not on record.
  const engagementDates =
    experience && (project.kind === "consulting" || project.kind === "contract")
      ? experience.dates
      : null;
  const caseStudyHref = project.caseStudy ? `/work/${project.slug}` : null;
  const large = size === "large";

  return (
    <article
      id={id}
      className={cn(
        id && "scroll-mt-28",
        "frame relative flex h-full flex-col",
        caseStudyHref && "frame-link",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2 border-b-3 border-ink p-4">
        <ProjectKindStamp kind={project.kind} />
        {project.status ? <ProjectStatusStamp status={project.status} /> : null}
        {engagementDates ? (
          <span className="t-data ml-auto">{engagementDates}</span>
        ) : null}
      </div>

      <div className={cn("flex flex-1 flex-col p-5", large && "md:p-8")}>
        <Heading
          className={cn(
            "uppercase",
            large ? "t-h2" : "t-h3 font-stretch-118%",
          )}
        >
          {caseStudyHref ? (
            <Link
              href={caseStudyHref}
              className="no-underline after:absolute after:inset-0 after:content-['']"
            >
              {project.title}
            </Link>
          ) : (
            project.title
          )}
        </Heading>

        {project.role ? (
          <p className="mt-3 font-bold">
            {project.role}
            {project.organisation ? (
              <span className="t-muted font-normal">
                {" "}
                · {project.organisation}
              </span>
            ) : null}
          </p>
        ) : project.organisation ? (
          <p className="mt-3 font-bold">{project.organisation}</p>
        ) : null}

        <p className={cn("mt-3 measure", large && "t-lead")}>
          {large && project.overview ? project.overview : project.summary}
        </p>

        {project.technologies.length > 0 ? (
          <ul className="tags mt-5" aria-label="Technologies">
            {project.technologies.slice(0, large ? 10 : 5).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-6">
          {caseStudyHref ? (
            <span className="inline-flex items-center gap-2 border-b-3 border-ink pb-0.5 font-[750] font-stretch-110%">
              Read the case study
              <ArrowRight size={16} />
            </span>
          ) : project.url ? (
            <ArrowLink href={project.url}>
              Visit {project.title}
            </ArrowLink>
          ) : project.details?.length ? (
            <ArrowLink href={`/work#${project.slug}`}>Project details</ArrowLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}
