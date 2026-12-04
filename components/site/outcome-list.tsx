import { ArrowLink } from "@/components/site/arrow-link";
import { SectionHeader } from "@/components/site/section-header";
import { Stamp } from "@/components/site/stamp";
import {
  engagementLabels,
  getExperienceById,
  getProjectBySlug,
  getRecordLink,
  outcomes,
  projectKindLabels,
  type ProfileOutcome,
} from "@/lib/content";

/** The engagement the result came from, so employment, consulting and contract stay distinct. */
function outcomeLabel(outcome: ProfileOutcome) {
  const role = outcome.experienceId
    ? getExperienceById(outcome.experienceId)
    : undefined;
  if (role) return engagementLabels[role.engagement];
  const project = outcome.projectSlug
    ? getProjectBySlug(outcome.projectSlug)
    : undefined;
  return project ? projectKindLabels[project.kind] : null;
}

/** Verified results under the home hero, each linked to the record it comes from. */
export function OutcomeList() {
  return (
    <section
      aria-labelledby="outcomes-title"
      className="section section--ruled container-x"
    >
      <SectionHeader
        id="outcomes-title"
        title="On the record"
        aside={
          <p className="t-lead">
            Results from employment, consulting and contract work. Each links
            to the role or case study it comes from.
          </p>
        }
      />
      <ul className="ruled">
        {outcomes.map((outcome) => {
          const label = outcomeLabel(outcome);
          const link = getRecordLink(outcome);
          return (
            <li
              key={outcome.organisation}
              className="grid-12 items-baseline gap-y-3 py-6 md:py-8"
            >
              <div className="col-span-4 flex flex-wrap items-center gap-3 md:col-span-3">
                <span className="text-lg leading-tight font-extrabold font-stretch-112%">
                  {outcome.organisation}
                </span>
                {label ? <Stamp tone="solid">{label}</Stamp> : null}
              </div>
              <p className="t-lead col-span-4 font-[650] md:col-span-9 lg:col-span-5">
                {outcome.result}
              </p>
              {link ? (
                <div className="col-span-4 md:col-span-9 md:col-start-4 lg:col-span-4 lg:col-start-auto lg:justify-self-end">
                  <ArrowLink href={link.href}>{link.label}</ArrowLink>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
