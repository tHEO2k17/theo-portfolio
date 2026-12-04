import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { EngagementStamp, Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import {
  concurrentEngagementsNote,
  engagementLabels,
  experiences,
  projects,
  type EngagementType,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";

const description =
  "Professional timeline of Theophilus Paintsil: technical delivery leadership, consulting for Grundfos, contract technical lead for Juduh, and frontend, fintech and full-stack roles since 2016.";

export const metadata = getPageMetadata({
  title: "Experience",
  description,
  path: "/experience",
});

export default function ExperiencePage() {
  const counts = experiences.reduce<Partial<Record<EngagementType, number>>>(
    (acc, entry) => {
      acc[entry.engagement] = (acc[entry.engagement] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: "Experience",
          description,
          path: "/experience",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Experience", path: "/experience" },
          ],
        })}
      />
      <PageHeader
        title="Experience"
        intro={
          <>
            <p>
              From installing infrastructure for clients in Accra in 2016 to
              leading delivery for teams in Germany, Denmark and the United
              States. Each role is marked as employment, consulting, contract,
              freelance contract or apprenticeship.
            </p>
            <p className="mt-4">{concurrentEngagementsNote}</p>
          </>
        }
      >
        <ul className="flex flex-wrap gap-3" aria-label="Roles by engagement type">
          {(Object.keys(counts) as EngagementType[]).map((type) => (
            <li key={type}>
              <Stamp>
                {engagementLabels[type]} · {counts[type]}
              </Stamp>
            </li>
          ))}
        </ul>
      </PageHeader>

      <ol className="container-x pb-24 md:pb-32" aria-label="Roles, newest first">
        {experiences.map((entry) => {
          const relatedProjects = projects.filter(
            (project) => project.experienceId === entry.id,
          );

          return (
            <li
              key={entry.id}
              id={entry.id}
              className="grid-12 scroll-mt-28 gap-y-6 border-t-3 border-ink py-10 md:py-14"
            >
              <div className="col-span-4 flex flex-col items-start gap-3 md:col-span-3">
                {entry.start ? (
                  <p className="t-data font-bold">{entry.dates}</p>
                ) : null}
                <EngagementStamp type={entry.engagement} />
                <p className="t-small t-muted">{entry.location}</p>
              </div>

              <div className="col-span-4 md:col-span-9">
                <h2 className="t-h2">{entry.title}</h2>
                <p className="t-h3 mt-2 font-stretch-110%">{entry.company}</p>
                {entry.earlierRoles?.length ? (
                  <p className="mt-1 font-semibold">
                    {entry.earlierRoles
                      .map((role) =>
                        role.dates
                          ? `Earlier: ${role.title}, ${role.dates}`
                          : `Earlier: ${role.title}`,
                      )
                      .join(" · ")}
                  </p>
                ) : null}
                {entry.organizationNote ? (
                  <p className="t-small t-muted mt-1">
                    {entry.organizationNote}
                  </p>
                ) : null}
                <p className="t-lead mt-5 measure">{entry.summary}</p>

                {entry.story ? (
                  <>
                    <div className="mt-8 grid gap-8 md:grid-cols-2">
                      <div>
                        <h3 className="font-[750] uppercase font-stretch-115%">
                          Responsibilities
                        </h3>
                        <ul className="list-square mt-3">
                          {entry.story.responsibilities.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="font-[750] uppercase font-stretch-115%">
                          What I did
                        </h3>
                        <ul className="list-square mt-3">
                          {entry.story.achievements.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <p className="mt-8 border-3 border-ink p-4 font-[650] measure md:p-5">
                      {entry.story.results}
                    </p>

                    <details className="group mt-6">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-2 border-b-3 border-ink pb-0.5 font-[750] font-stretch-110% [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">Show context</span>
                        <span className="hidden group-open:inline">
                          Hide context
                        </span>
                      </summary>
                      <div className="mt-5 grid gap-4 measure">
                        <p>
                          <strong className="font-[750]">Context. </strong>
                          {entry.story.context}
                        </p>
                        <p>
                          <strong className="font-[750]">Problem. </strong>
                          {entry.story.problem}
                        </p>
                        <p>
                          <strong className="font-[750]">Lesson. </strong>
                          {entry.story.lesson}
                        </p>
                      </div>
                    </details>
                  </>
                ) : null}

                {entry.technologies.length > 0 ? (
                  <ul className="tags mt-8" aria-label="Technologies">
                    {entry.technologies.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                ) : null}

                {relatedProjects.length > 0 ? (
                  <p className="mt-6">
                    Projects:{" "}
                    {relatedProjects.map((project, index) => (
                      <span key={project.slug}>
                        {index > 0 ? ", " : null}
                        <Link
                          href={
                            project.caseStudy
                              ? `/work/${project.slug}`
                              : `/work#${project.slug}`
                          }
                          className="link font-bold"
                        >
                          {project.title}
                          {project.caseStudy ? " (case study)" : null}
                        </Link>
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
