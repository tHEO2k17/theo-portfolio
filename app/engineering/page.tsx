import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { SkillLevelStamp, Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import {
  getExperienceById,
  getProjectBySlug,
  skillGroups,
  type Skill,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";

const description =
  "Frontend, backend, mobile, cloud, delivery and security skills, each linked to the roles and projects where it was used professionally.";

export const metadata = getPageMetadata({
  title: "Engineering Skills and Technology Stack",
  description,
  path: "/engineering",
});

function isMapped(skill: Skill) {
  return (skill.usedAt?.length ?? 0) + (skill.usedOn?.length ?? 0) > 0;
}

function splitSkills(skills: Skill[]) {
  return {
    rows: skills.filter(
      (skill) => skill.level === "developing" || isMapped(skill),
    ),
    unmapped: skills.filter(
      (skill) => skill.level === "professional" && !isMapped(skill),
    ),
    personal: skills.filter((skill) => skill.level === "personal"),
  };
}

/** Employers first, then professional projects, as one list of links. */
function evidenceLinks(skill: Skill) {
  const roles = (skill.usedAt ?? []).flatMap((id) => {
    const role = getExperienceById(id);
    return role ? [{ key: id, href: `/experience#${id}`, label: role.company }] : [];
  });
  const work = (skill.usedOn ?? []).flatMap((slug) => {
    const project = getProjectBySlug(slug);
    if (!project) return [];
    const href = project.caseStudy ? `/work/${slug}` : `/work#${slug}`;
    return [{ key: slug, href, label: project.title }];
  });
  return [...roles, ...work];
}

export default function EngineeringPage() {
  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: "Engineering",
          description,
          path: "/engineering",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Engineering", path: "/engineering" },
          ],
        })}
      />
      <PageHeader
        title="Engineering"
        intro={
          <p>
            What I work with, grouped by discipline, and where I used it.
            Skills I am still building are marked as developing rather than
            mixed in with professional experience.
          </p>
        }
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="flex items-center gap-2">
              <Stamp tone="solid">Professional</Stamp>
              <span className="t-small">Used in paid work</span>
            </span>
            <span className="flex items-center gap-2">
              <Stamp tone="dashed">Developing</Stamp>
              <span className="t-small">Active learning area</span>
            </span>
          </div>
        </div>
        <nav aria-label="Disciplines" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {skillGroups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="block border-2 border-ink px-3 py-1.5 text-[0.9375rem] font-bold no-underline transition-colors duration-150 hover:bg-ink hover:text-cream"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="container-x pb-24 md:pb-32">
        {skillGroups.map((group) => {
          const { rows, unmapped, personal } = splitSkills(group.skills);
          return (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="grid-12 scroll-mt-28 gap-y-8 border-t-3 border-ink py-12 md:py-16"
          >
            <div className="col-span-4 md:col-span-4">
              <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
                <h2 id={`${group.id}-title`} className="t-h2 hyphens-auto md:text-[clamp(1.75rem,1.1rem+1.5vw,2.5rem)]">
                  {group.title}
                </h2>
                <p className="mt-4">{group.description}</p>
              </div>
            </div>

            <div className="col-span-4 md:col-span-8">
              <table role="table" className="w-full border-collapse text-left">
                <caption className="sr-only">
                  {group.title}: skill, level and where it was used
                </caption>
                <thead role="rowgroup" className="sr-only sm:not-sr-only">
                  <tr role="row" className="border-b-3 border-ink">
                    <th scope="col" role="columnheader" className="t-data py-3 pr-4 font-semibold">
                      Skill
                    </th>
                    <th scope="col" role="columnheader" className="t-data py-3 pr-4 font-semibold">
                      Level
                    </th>
                    <th scope="col" role="columnheader" className="t-data py-3 font-semibold">
                      Where used
                    </th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {rows.map((skill) => (
                    <tr
                      key={skill.name}
                      role="row"
                      className="flex flex-col gap-2 border-b-2 border-ink py-4 sm:table-row sm:py-0"
                    >
                      <th
                        scope="row"
                        role="rowheader"
                        className="text-[1.125rem] font-[750] sm:py-4 sm:pr-4"
                      >
                        {skill.name}
                      </th>
                      <td role="cell" className="sm:py-4 sm:pr-4">
                        <SkillLevelStamp level={skill.level} />
                      </td>
                      <td role="cell" className="t-small sm:py-4">
                        {isMapped(skill) ? (
                          evidenceLinks(skill).map((link, index) => (
                            <span key={link.key}>
                              {index > 0 ? ", " : null}
                              <Link href={link.href} className="link">
                                {link.label}
                              </Link>
                            </span>
                          ))
                        ) : (
                          <span className="t-muted">Labs and study</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {unmapped.length > 0 ? (
                <p className="mt-5">
                  <span className="font-bold">Also used professionally: </span>
                  {unmapped.map((skill) => skill.name).join(", ")}
                </p>
              ) : null}
              {personal.length > 0 ? (
                <p className="mt-3">
                  <span className="font-bold">
                    Personal projects and independent learning only:{" "}
                  </span>
                  {personal.map((skill) => skill.name).join(", ")}
                </p>
              ) : null}
            </div>
          </section>
          );
        })}
      </div>
    </>
  );
}
