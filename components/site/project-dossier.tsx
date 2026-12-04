import Link from "next/link";
import { getExperienceById } from "@/lib/content/experience";
import type { Project } from "@/lib/content/types";
import { ArrowLink } from "./arrow-link";
import { ProjectKindStamp, ProjectStatusStamp } from "./stamp";

/**
 * A ruled index row for a project that has confirmed detail but no full case
 * study. It states only what is on record: what the product is, the lists the
 * owner confirmed, the stack, and any public links. The row carries the
 * project slug as its id, so other pages can link to `/work#slug`.
 */
export function ProjectDossier({ project }: { project: Project }) {
  const experience = project.experienceId
    ? getExperienceById(project.experienceId)
    : undefined;
  // The organisation is implied by the role link below, so it is not repeated.
  const byline = [project.role, experience ? null : project.organisation]
    .filter(Boolean)
    .join(" · ");

  return (
    <li
      id={project.slug}
      className="grid-12 scroll-mt-28 gap-y-6 py-10 md:py-14"
    >
      <div className="col-span-4 md:col-span-4">
        <h3 className="t-h2 break-words hyphens-auto">{project.title}</h3>
        <div className="mt-5 flex flex-wrap gap-2">
          <ProjectKindStamp kind={project.kind} />
          {project.status ? (
            <ProjectStatusStamp status={project.status} />
          ) : null}
        </div>
        {byline ? <p className="mt-4 font-bold">{byline}</p> : null}
        {experience ? (
          <p className="t-small mt-2">
            Part of my{" "}
            <Link href={`/experience#${experience.id}`} className="link">
              {experience.company} role
            </Link>
          </p>
        ) : null}
      </div>

      <div className="col-span-4 md:col-span-7 md:col-start-6">
        <p className="t-lead max-w-[56ch]">{project.summary}</p>
        {project.overview ? (
          <p className="mt-4 max-w-[60ch]">{project.overview}</p>
        ) : null}

        {project.scopeNote ? (
          <p className="mt-6 border-3 border-ink p-4 font-[650] measure md:p-5">
            {project.scopeNote}
          </p>
        ) : null}

        {project.details?.length ? (
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            {project.details.map((detail) => (
              <div key={detail.title}>
                <h4 className="font-[750] uppercase font-stretch-115%">
                  {detail.title}
                </h4>
                <ul className="list-square mt-3">
                  {detail.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}

        {project.technologies.length > 0 ? (
          <ul className="tags mt-8" aria-label="Technologies">
            {project.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        ) : null}

        {project.url || project.reference ? (
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            {project.url ? (
              <ArrowLink href={project.url}>Visit {project.title}</ArrowLink>
            ) : null}
            {project.reference ? (
              <ArrowLink href={project.reference.href}>
                {project.reference.label}
              </ArrowLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}
