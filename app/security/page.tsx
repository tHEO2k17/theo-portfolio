import Link from "next/link";
import { ArrowLink } from "@/components/site/arrow-link";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeader } from "@/components/site/section-header";
import { Stamp, type StampTone } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import { WritingLinks } from "@/components/writing/writing-links";
import {
  getExperienceById,
  publishedSecurityEntries,
  securityCategories,
  securityEntryKindLabels,
  securityInPractice,
  type SecurityEntry,
} from "@/lib/content";
import { getArticles } from "@/lib/articles";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";
import { getArticleNoteType } from "@/lib/writing";

const description =
  "Where security has been part of professional delivery, kept separate from current learning, authorised labs and personal DevSecOps practice.";

export const metadata = getPageMetadata({
  title: "Application Security and DevSecOps",
  description,
  path: "/security",
});

/** The legend label an entry carries. Learning is a kind, not a context. */
function entryLabel(entry: SecurityEntry): { label: string; tone: StampTone } {
  if (entry.context === "professional") return { label: "Professional", tone: "solid" };
  if (entry.kind === "learning") return { label: "Learning", tone: "outline" };
  if (entry.context === "lab") return { label: "Authorised lab", tone: "outline" };
  return { label: "Personal project", tone: "outline" };
}

const legend: { label: string; tone: StampTone; detail: string }[] = [
  { label: "Professional", tone: "solid", detail: "Paid work for an employer or client" },
  { label: "Personal project", tone: "outline", detail: "Security work on my own software" },
  { label: "Authorised lab", tone: "outline", detail: "Targets built to be tested, with permission" },
  { label: "Learning", tone: "outline", detail: "Structured study" },
];

function categoryTitle(id: SecurityEntry["category"]) {
  return securityCategories.find((category) => category.id === id)?.title ?? id;
}

/** Every Security Notes article, newest first. */
const securityArticleSlugs = getArticles()
  .filter((article) => getArticleNoteType(article) === "Security Notes")
  .map((article) => article.slug);

export default function SecurityPage() {
  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: "Application Security and DevSecOps",
          description,
          path: "/security",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Security", path: "/security" },
          ],
        })}
      />
      <PageHeader
        title="Security"
        intro={
          <>
            <p>
              Application security and DevSecOps are where my engineering is
              heading. I bring more than eight years of building and shipping software
              to it, not a background in penetration testing.
            </p>
            <p className="mt-4">
              This page keeps them apart: security work that was part of paid
              delivery, my own security projects, authorised labs, and
              structured learning.
            </p>
          </>
        }
      >
        <div
          role="group"
          aria-label="Labels used on this page"
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
        >
          {legend.map((item) => (
            <span key={item.label} className="flex items-center gap-2">
              <Stamp tone={item.tone}>{item.label}</Stamp>
              <span className="t-small">{item.detail}</span>
            </span>
          ))}
        </div>
      </PageHeader>

      <section
        aria-labelledby="in-practice-title"
        className="section section--ruled container-x"
      >
        <SectionHeader
          id="in-practice-title"
          title="Security in my professional work"
          aside={
            <p className="t-lead">
              Not security job titles, but delivery work where security was
              part of the job.
            </p>
          }
        />
        <ul className="ruled">
          {securityInPractice.map((item) => {
            const role = getExperienceById(item.experienceId);
            return (
              <li
                key={item.title}
                className="grid-12 items-baseline gap-y-3 py-7 md:py-8"
              >
                <div className="hidden flex-col items-start gap-2 md:col-span-3 md:flex">
                  <Stamp tone="solid">Professional</Stamp>
                  {role ? <span className="t-data">{role.dates}</span> : null}
                </div>
                <div className="col-span-4 md:col-span-6">
                  <h3 className="t-h3">{item.title}</h3>
                  {role ? (
                    <p className="t-data mt-2 md:hidden">{role.dates}</p>
                  ) : null}
                  <p className="mt-2 measure">{item.detail}</p>
                </div>
                {role ? (
                  <div className="col-span-4 md:col-span-3 md:text-right">
                    <ArrowLink href={`/experience#${role.id}`}>
                      {role.company}
                    </ArrowLink>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="now-title"
        className="section section--ruled container-x"
      >
        <SectionHeader
          id="now-title"
          title="Where I am now"
          aside={
            <p className="t-lead">
              Coursework, authorised labs and security work on my own
              software. None of it is client work, and none of it is a
              certification.
            </p>
          }
        />
        <ul className="ruled">
          {publishedSecurityEntries.map((entry) => {
            const { label, tone } = entryLabel(entry);
            return (
              <li
                key={entry.slug}
                id={entry.slug}
                className="grid-12 scroll-mt-28 items-baseline gap-y-3 py-7 md:py-8"
              >
                <div className="col-span-4 flex flex-wrap items-center gap-x-4 gap-y-2 md:col-span-3 md:flex-col md:items-start">
                  <Stamp tone={tone}>{label}</Stamp>
                  <span className="t-data">{entry.date}</span>
                </div>
                <div className="col-span-4 md:col-span-6">
                  <h3 className="t-h3">
                    {entry.url ? (
                      <Link href={entry.url} className="link">
                        {entry.title}
                      </Link>
                    ) : (
                      entry.title
                    )}
                  </h3>
                  {/* The stamp already says "Learning" or "Authorised lab". */}
                  {entry.kind !== "learning" && entry.kind !== "lab" ? (
                    <p className="t-data mt-2">
                      {securityEntryKindLabels[entry.kind]}
                    </p>
                  ) : null}
                  <p className="mt-2 measure">{entry.summary}</p>
                </div>
                <div className="col-span-4 md:col-span-3 md:text-right">
                  <ArrowLink href={`/security#${entry.category}`}>
                    {categoryTitle(entry.category)}
                  </ArrowLink>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="focus-title" className="on-dark">
        <div className="section container-x">
          <SectionHeader
            id="focus-title"
            title="Focus areas"
            aside={
              <p className="t-lead t-muted">
                The seven areas the study, labs and practice above are
                organised around, from the code itself out to the pipeline
                and the cloud.
              </p>
            }
          />

          <ol className="ruled">
            {securityCategories.map((category) => (
              <li
                key={category.id}
                id={category.id}
                className="grid-12 scroll-mt-28 gap-y-4 py-7 md:py-9"
              >
                <h3 className="t-h3 col-span-4 uppercase font-stretch-112% md:col-span-4">
                  {category.title}
                </h3>
                <div className="col-span-4 md:col-span-6 md:col-start-6">
                  <p>{category.description}</p>
                  <ul className="tags mt-4 text-grey" aria-label="Topics">
                    {category.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="security-writing-title"
        className="section container-x"
      >
        <SectionHeader
          id="security-writing-title"
          title="Security writing"
          aside={
            <p className="t-lead">
              What the study and practice above look like applied to
              engineering work: threat modelling, API authorisation and the
              delivery pipeline.
            </p>
          }
        />
        <WritingLinks slugs={securityArticleSlugs} />
      </section>

      <section
        aria-labelledby="follow-title"
        className="section container-x"
      >
        <div className="grid-12 gap-y-8">
          <h2 id="follow-title" className="t-h2 col-span-4 md:col-span-6">
            Hiring for AppSec or DevSecOps?
          </h2>
          <div className="col-span-4 self-end md:col-span-5 md:col-start-8">
            <p className="t-lead">
              I am looking for teams where delivery experience counts and
              security depth can grow.
            </p>
            <div className="mt-7 flex flex-wrap gap-5">
              <Link href="/contact" className="btn btn-primary">
                Get in touch
              </Link>
              <Link href="/engineering#appsec" className="btn btn-secondary">
                Skills breakdown
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
