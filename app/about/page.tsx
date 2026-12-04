import Link from "next/link";
import { ArrowLink } from "@/components/site/arrow-link";
import { ArrowRight } from "@/components/site/icons";
import { Manifest } from "@/components/site/manifest";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeader } from "@/components/site/section-header";
import { StructuredData } from "@/components/structured-data";
import {
  aboutDirection,
  aboutStory,
  currentFocus,
  education,
  experiences,
  getCareerStartYear,
  profile,
  recognition,
  workingPrinciples,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { STATIC_ROUTES } from "@/lib/routes";
import { getProfilePageStructuredData } from "@/lib/structured-data";

const description =
  "From installing infrastructure in Accra to leading delivery for teams in Europe and the US, and why application security and DevSecOps come next.";

export const metadata = getPageMetadata({
  title: "About Theophilus Paintsil, Senior Software Engineer in Accra",
  description,
  path: "/about",
});

const ABOUT_LAST_MODIFIED =
  STATIC_ROUTES.find((route) => route.path === "/about")?.lastModified ?? "";

export default function AboutPage() {
  const companies = new Set(experiences.map((entry) => entry.company)).size;

  return (
    <>
      <StructuredData
        data={getProfilePageStructuredData({
          description,
          path: "/about",
          dateModified: ABOUT_LAST_MODIFIED,
        })}
      />
      <PageHeader
        title="About"
        intro={
          <p>Engineer first. {profile.intro}</p>
        }
      />

      <section
        aria-labelledby="story-title"
        className="section section--ruled container-x"
      >
        <div className="grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <h2 id="story-title" className="t-h2">
              The story so far
            </h2>
            <div className="t-lead mt-8 grid gap-6 measure">
              {aboutStory.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <aside
            aria-label="At a glance"
            className="col-span-4 md:col-span-4 md:col-start-9 md:pt-20"
          >
            <div className="frame p-5 md:p-6">
              <h2 className="t-h3 uppercase">At a glance</h2>
              <Manifest
                className="mt-5"
                rows={[
                  { label: "Based in", value: profile.location },
                  {
                    label: "Since",
                    value: `${getCareerStartYear()}, ${companies} companies`,
                  },
                  { label: "Works with", value: profile.workingWith },
                  { label: "Direction", value: "Application security, DevSecOps" },
                  { label: "Open to", value: profile.openTo },
                ]}
              />
              <div className="mt-6">
                <ArrowLink href="/experience">Full experience</ArrowLink>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section aria-labelledby="direction-title" className="on-dark">
        <div className="section container-x">
          <div className="grid-12 gap-y-8">
            <h2
              id="direction-title"
              className="t-h2 col-span-4 md:col-span-5"
            >
              Why security, and why now
            </h2>
            <div className="t-lead col-span-4 grid gap-6 measure md:col-span-6 md:col-start-7">
              {aboutDirection.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="pt-2">
                <Link href="/security" className="btn btn-inverse">
                  Security practice
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="principles-title"
        className="section container-x"
      >
        <SectionHeader
          id="principles-title"
          title="How I work"
          aside={
            <p className="t-lead">
              The habits I built across eight organisations and a lot of
              production releases.
            </p>
          }
        />
        <ul className="ruled">
          {workingPrinciples.map((principle) => (
            <li
              key={principle.title}
              className="grid-12 items-baseline gap-y-2 py-6 md:py-7"
            >
              <h3 className="t-h3 col-span-4 md:col-span-6">
                {principle.title}
              </h3>
              <p className="col-span-4 md:col-span-5 md:col-start-8">
                {principle.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="focus-title"
        className="section container-x"
      >
        <div className="grid-12 gap-y-14">
          <div className="col-span-4 md:col-span-5">
            <h2 id="focus-title" className="t-h3 uppercase">
              Current focus
            </h2>
            <ul className="list-square t-lead mt-6">
              {currentFocus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="col-span-4 md:col-span-6 md:col-start-7">
            <h2 id="education" className="t-h3 uppercase">
              Education
            </h2>
            <ul className="ruled mt-6">
              {education.map((entry) => (
                <li key={entry.degree} className="flex justify-between gap-4 py-4">
                  <span>
                    <span className="block font-[750]">{entry.degree}</span>
                    <span className="t-muted block">{entry.institution}</span>
                    {entry.note ? (
                      <span className="t-small mt-1 block">{entry.note}</span>
                    ) : null}
                  </span>
                  {entry.year ? (
                    <span className="t-data shrink-0 pt-1">{entry.year}</span>
                  ) : null}
                </li>
              ))}
            </ul>

            <h2 className="t-h3 mt-14 uppercase">Recognition</h2>
            <ul className="ruled mt-6">
              {recognition.map((entry) => (
                <li key={entry.title} className="py-4">
                  <span className="block font-[750]">{entry.title}</span>
                  <span className="t-muted">{entry.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <nav
        aria-label="Next steps"
        className="container-x pb-24 md:pb-32"
      >
        <ul className="flex flex-wrap gap-x-10 gap-y-4 border-t-3 border-ink pt-10">
          <li>
            <ArrowLink href="/experience">Full career history</ArrowLink>
          </li>
          <li>
            <ArrowLink href="/services">Freelance and consulting services</ArrowLink>
          </li>
          <li>
            <ArrowLink href="/contact">Get in touch</ArrowLink>
          </li>
        </ul>
      </nav>
    </>
  );
}
