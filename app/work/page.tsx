import { PageHeader } from "@/components/site/page-header";
import { ProjectDossier } from "@/components/site/project-dossier";
import { ProjectEntry } from "@/components/site/project-entry";
import { SectionHeader } from "@/components/site/section-header";
import { Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import {
  getCaseStudyProjects,
  projectKindLabels,
  projects,
  type Project,
  type ProjectKind,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";

const description =
  "Selected work by Theophilus Paintsil: IoT and mobile delivery for Grundfos, a cybersecurity product for Juduh, the Ambylon learning platform, multi-tenant SaaS, fintech apps for Ghana and its diaspora, and personal products.";

export const metadata = getPageMetadata({
  title: "Work",
  description,
  path: "/work",
});

export default function WorkPage() {
  const caseStudies = getCaseStudyProjects();
  const described = projects.filter((project) => !project.caseStudy);
  const isPersonal = (project: Project) =>
    project.kind === "personal" || project.kind === "experiment";
  const platforms = described.filter(
    (project) => !isPersonal(project) && (project.details?.length ?? 0) > 0,
  );
  const professional = described.filter(
    (project) => !isPersonal(project) && !project.details?.length,
  );
  const personal = described.filter(isPersonal);

  const kindCounts = projects.reduce<Partial<Record<ProjectKind, number>>>(
    (acc, project) => {
      acc[project.kind] = (acc[project.kind] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: "Work",
          description,
          path: "/work",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Work", path: "/work" },
          ],
        })}
      />
      <PageHeader
        title="Work"
        intro={
          <p>
            Products, platforms and engagements. Not all of them are public,
            so every entry says what it was: consulting, contract, client or
            employer work, a proof of concept, or something of my own.
          </p>
        }
      >
        <ul className="flex flex-wrap gap-3" aria-label="Projects by type">
          {(Object.keys(kindCounts) as ProjectKind[]).map((kind) => (
            <li key={kind}>
              <Stamp>
                {projectKindLabels[kind]} · {kindCounts[kind]}
              </Stamp>
            </li>
          ))}
        </ul>
      </PageHeader>

      <section
        aria-labelledby="case-studies-title"
        className="section section--ruled container-x"
      >
        <SectionHeader
          id="case-studies-title"
          title="Case studies"
          aside={
            <p className="t-lead">
              The engagements I can describe in depth: the problem, what I
              did, how it was built and what changed.
            </p>
          }
        />
        <div className="grid-12 gap-y-10">
          {caseStudies.map((project, index) => (
            <ProjectEntry
              key={project.slug}
              project={project}
              size="large"
              headingLevel="h3"
              className={
                index % 2 === 0
                  ? "col-span-4 md:col-span-7"
                  : "col-span-4 md:col-span-7 md:col-start-6"
              }
            />
          ))}
        </div>
      </section>

      {platforms.length > 0 ? (
        <section
          aria-labelledby="platforms-title"
          className="section section--ruled container-x"
        >
          <SectionHeader
            id="platforms-title"
            title="Platforms and client work"
            aside={
              <p className="t-lead">
                Larger platforms and client engagements: what each product
                is, my part in it, and the stack.
              </p>
            }
          />
          <ul className="ruled">
            {platforms.map((project) => (
              <ProjectDossier key={project.slug} project={project} />
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-labelledby="products-title"
        className="section section--ruled container-x"
      >
        <SectionHeader
          id="products-title"
          title="Product work"
          aside={
            <p className="t-lead">
              Shipped apps and platforms, most of them live. Fintech,
              insurance, marketplaces and fitness.
            </p>
          }
        />
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {professional.map((project) => (
            <ProjectEntry
              key={project.slug}
              id={project.slug}
              project={project}
            />
          ))}
        </div>
      </section>

      {personal.length > 0 ? (
        <section
          aria-labelledby="personal-title"
          className="section section--ruled container-x"
        >
          <SectionHeader
            id="personal-title"
            title="My own projects"
            aside={
              <p className="t-lead">
                Products I am building independently. Not client work, and
                not presented as launched.
              </p>
            }
          />
          <ul className="ruled">
            {personal.map((project) => (
              <ProjectDossier key={project.slug} project={project} />
            ))}
          </ul>
        </section>
      ) : null}

    </>
  );
}
