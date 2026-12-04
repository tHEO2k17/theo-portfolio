import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/site/arrow-link";
import { ArrowLeft, ArrowRight } from "@/components/site/icons";
import { Manifest } from "@/components/site/manifest";
import { ProjectKindStamp, ProjectStatusStamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import { WritingLinks } from "@/components/writing/writing-links";
import {
  engagementLabels,
  getCaseStudyProjects,
  getExperienceById,
  getProjectBySlug,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCaseStudyProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project?.caseStudy) return {};

  return getPageMetadata({
    title: `${project.title} case study`,
    description: project.summary ?? project.overview ?? project.title,
    path: `/work/${project.slug}`,
    images: [
      {
        url: `/work/${project.slug}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${project.title} case study by Theophilus Paintsil`,
      },
    ],
  });
}

function CaseSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid-12 gap-y-5 border-t-3 border-ink py-10 md:py-14"
    >
      <h2 id={id} className="t-h3 col-span-4 uppercase md:col-span-4">
        {title}
      </h2>
      <div className="col-span-4 measure md:col-span-8">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project?.caseStudy) notFound();

  const study = project.caseStudy;
  const experience = project.experienceId
    ? getExperienceById(project.experienceId)
    : undefined;
  const all = getCaseStudyProjects();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length];

  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: `${project.title} case study`,
          description: project.overview ?? project.title,
          path: `/work/${project.slug}`,
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Work", path: "/work" },
            { name: project.title, path: `/work/${project.slug}` },
          ],
        })}
      />

      <article>
        <header className="container-x pt-10 pb-14 md:pt-14 md:pb-20">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 font-bold no-underline hover:underline"
          >
            <ArrowLeft size={16} />
            All work
          </Link>

          <div className="grid-12 mt-10 gap-y-10">
            <div className="col-span-4 md:col-span-7">
              <h1 className="t-h1 uppercase">{project.title}</h1>
              <div className="mt-6 flex flex-wrap gap-2">
                <ProjectKindStamp kind={project.kind} />
                {project.status ? (
                  <ProjectStatusStamp status={project.status} />
                ) : null}
              </div>
              {project.overview ? (
                <p className="t-lead mt-8 measure">{project.overview}</p>
              ) : null}
              {project.reference ? (
                <div className="mt-6">
                  <ArrowLink href={project.reference.href}>
                    {project.reference.label}
                  </ArrowLink>
                </div>
              ) : null}
            </div>
            <div className="col-span-4 md:col-span-4 md:col-start-9 md:pt-3">
              <Manifest
                rows={[
                  { label: "Role", value: project.role },
                  { label: "For", value: project.organisation },
                  {
                    label: "Engagement",
                    value: experience
                      ? engagementLabels[experience.engagement]
                      : null,
                  },
                  { label: "Period", value: experience?.dates },
                  { label: "Domain", value: project.domain.join(", ") },
                ]}
              />
            </div>
          </div>
        </header>

        <div className="container-x pb-16">
          <CaseSection id="problem" title="Problem">
            <p className="t-lead">{study.problem}</p>
          </CaseSection>

          <CaseSection id="contribution" title="My contribution">
            <ul className="list-square">
              {study.contribution.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CaseSection>

          {study.architecture ? (
            <CaseSection id="architecture" title="Architecture">
              <p>{study.architecture}</p>
            </CaseSection>
          ) : null}

          {study.decisions?.length ? (
            <CaseSection id="decisions" title="Technical decisions">
              <ul className="list-square">
                {study.decisions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CaseSection>
          ) : null}

          {project.technologies.length > 0 ? (
            <CaseSection id="technologies" title="Technologies">
              <ul className="tags">
                {project.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </CaseSection>
          ) : null}

          {study.challenges?.length ? (
            <CaseSection id="challenges" title="Challenges">
              <ul className="list-square">
                {study.challenges.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </CaseSection>
          ) : null}

          <section
            aria-labelledby="outcomes"
            className="grid-12 gap-y-5 border-t-3 border-ink py-10 md:py-14"
          >
            <h2 id="outcomes" className="t-h3 col-span-4 uppercase md:col-span-4">
              Outcomes
            </h2>
            <p className="frame t-lead col-span-4 p-6 font-[650] md:col-span-8 md:p-8">
              {study.outcomes}
            </p>
          </section>

          {study.writing?.length ? (
            <CaseSection id="related-writing" title="Related writing">
              <p>
                Articles on the practices behind this work. They use
                illustrative examples, not this project&apos;s internal design.
              </p>
              <WritingLinks slugs={study.writing} className="mt-6" />
            </CaseSection>
          ) : null}
        </div>

        <footer className="container-x pb-24">
          <div className="flex flex-col gap-8 border-t-3 border-ink pt-10 md:flex-row md:items-end md:justify-between">
            {experience ? (
              <ArrowLink href={`/experience#${experience.id}`}>
                The {experience.company} role in full
              </ArrowLink>
            ) : (
              <span />
            )}
            {next && next.slug !== slug ? (
              <Link
                href={`/work/${next.slug}`}
                className="frame frame-link flex items-center gap-6 p-5 md:min-w-80"
              >
                <span className="t-h3">
                  Next: <span className="uppercase">{next.title}</span>
                </span>
                <ArrowRight size={22} className="ml-auto" />
              </Link>
            ) : null}
          </div>
        </footer>
      </article>
    </>
  );
}
