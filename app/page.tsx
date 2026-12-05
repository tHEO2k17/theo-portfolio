import { getImageProps } from "next/image";
import Link from "next/link";
import { ArrowLink } from "@/components/site/arrow-link";
import { ArrowRight } from "@/components/site/icons";
import { LegacyHashRedirect } from "@/components/site/legacy-hash-redirect";
import { Manifest } from "@/components/site/manifest";
import { OutcomeList } from "@/components/site/outcome-list";
import { ProjectEntry } from "@/components/site/project-entry";
import { SectionHeader } from "@/components/site/section-header";
import { EngagementStamp, Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import { formatArticleDate, getArticleSummaries } from "@/lib/articles";
import {
  experiences,
  getFeaturedProjects,
  profile,
  projects,
  securityCategories,
  securityInPractice,
  skillGroups,
} from "@/lib/content";
import { getHomeStructuredData } from "@/lib/structured-data";
import {
  getArticleNoteType,
  writingIntro,
  writingTopicLabels,
} from "@/lib/writing";
import portrait from "@/public/theophilus-portrait.jpg";

const PORTRAIT_ALT =
  "Portrait of Theophilus Paintsil in round metal glasses and a black t-shirt.";

/** A 1x1 transparent GIF: what the hidden portrait resolves to. */
const BLANK_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const portraitVariants = {
  mobile: {
    // Shown below 48rem (md). At md and up it resolves to BLANK_IMAGE.
    hiddenMedia: "(min-width: 48rem)",
    sizes: "92vw",
    className: "aspect-[2/1] h-auto w-full object-cover object-[50%_36%]",
  },
  desktop: {
    hiddenMedia: "(max-width: 47.99rem)",
    sizes: "(min-width: 1360px) 400px, 30vw",
    className: "aspect-[4/5] h-auto w-full object-cover object-[50%_35%]",
  },
} as const;

/**
 * The hero portrait is the mobile LCP element. Each crop lives in its own
 * figure, and a <picture> source swaps the hidden one for an inline blank, so
 * each viewport downloads one portrait, at high fetch priority. (next/image
 * preloads every `priority` image at every width, so both downloaded before.)
 */
function Portrait({ variant }: { variant: keyof typeof portraitVariants }) {
  const config = portraitVariants[variant];
  const { props } = getImageProps({
    src: portrait,
    alt: PORTRAIT_ALT,
    sizes: config.sizes,
    placeholder: "blur",
    loading: "eager",
    fetchPriority: "high",
    className: config.className,
  });
  return (
    <picture className="block">
      <source media={config.hiddenMedia} srcSet={BLANK_IMAGE} />
      <img {...props} alt={PORTRAIT_ALT} />
    </picture>
  );
}

export default function HomePage() {
  const featured = getFeaturedProjects();
  const latestArticles = getArticleSummaries().slice(0, 3);
  const datedRoles = experiences.filter((entry) => entry.start !== null);
  const buildGroups = skillGroups.filter(
    (group) => group.id !== "appsec" && group.id !== "devsecops",
  );

  return (
    <>
      <StructuredData data={getHomeStructuredData()} />
      <LegacyHashRedirect />

      {/* 1. Who I am */}
      <section
        aria-labelledby="hero-title"
        className="container-x pt-6 pb-20 md:pt-16 md:pb-28"
      >
        <div className="grid-12 gap-y-10">
          <div className="col-span-4 md:col-span-8">
            <h1 id="hero-title" className="t-display">
              Theophilus{" "}
              <br />
              Paintsil
            </h1>

            {/* Title first, specialisations under it: the order the
                name, title and focus should be read in. */}
            <div className="role-strip mt-5 md:mt-7">
              <p className="role-strip-title">{profile.title}</p>
              <ul className="role-strip-list" aria-label="Specialisations">
                {profile.specialisations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <figure className="portrait-frame mt-6 mr-[var(--offset)] md:hidden">
              <Portrait variant="mobile" />
            </figure>

            <p className="t-h2 mt-5 max-w-[19ch] text-[1.625rem] md:mt-12 md:text-[length:var(--text-h2)]">
              {profile.statement}
            </p>

            <p className="t-lead mt-3 max-w-[48ch] md:mt-6">{profile.intro}</p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-4 md:mt-9">
              <Link href="/work" className="btn btn-primary">
                View my work
                <ArrowRight size={18} />
              </Link>
              <Link href="/contact" className="btn btn-secondary">
                Get in touch
              </Link>
            </div>
          </div>

          <div className="col-span-4 md:col-span-4 md:pt-28 lg:pt-44">
            <figure className="portrait-frame hidden md:block">
              <Portrait variant="desktop" />
            </figure>
            <Manifest
              className="mt-8"
              rows={[
                { label: "Based in", value: profile.location },
                { label: "Works with", value: profile.workingWith },
                { label: "Open to", value: profile.openTo },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Verified results, each linked to its record */}
      <OutcomeList />

      {/* 2. What I build */}
      <section aria-labelledby="build-title" className="section container-x">
        <SectionHeader
          id="build-title"
          title="What I build"
          aside={
            <p className="t-lead">
              Web, mobile, backend and the infrastructure that ships them.
              More than eight years across fintech, IoT, enterprise portals and
              security products.
            </p>
          }
        />
        <ul className="ruled">
          {buildGroups.map((group) => (
            <li key={group.id}>
              <Link
                href={`/engineering#${group.id}`}
                className="group grid-12 items-baseline gap-y-2 py-6 no-underline transition-colors duration-150 hover:bg-ink hover:text-cream md:py-7"
              >
                <span className="t-h3 col-span-4 uppercase md:col-span-4 md:pl-3">
                  {group.title}
                </span>
                <span className="col-span-4 md:col-span-5">
                  {group.description}
                </span>
                <span className="t-data col-span-4 flex flex-wrap gap-x-3 gap-y-1 md:col-span-3 md:justify-end md:pr-3">
                  {group.skills
                    .filter((skill) => skill.level === "professional")
                    .slice(0, 3)
                    .map((skill) => (
                      // No nowrap: a long name such as "Google Cloud (Cloud
                      // Run, …)" is wider than a phone and was clipped.
                      <span key={skill.name} className="max-w-full">
                        {skill.name}
                      </span>
                    ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. What I have delivered */}
      <section
        aria-labelledby="work-title"
        className="section container-x"
      >
        <SectionHeader
          id="work-title"
          title="Selected work"
          aside={
            <p className="t-lead">
              Each project says what it was: consulting, contract, client or
              employer work, or my own. {projects.length} in the full index.
            </p>
          }
        />
        <div className="grid-12 gap-y-10 md:gap-y-12">
          {featured.map((project, index) => {
            const wide = index === 0 || index === 3;
            return (
              <ProjectEntry
                key={project.slug}
                project={project}
                size={wide ? "large" : "regular"}
                className={
                  wide
                    ? "col-span-4 md:col-span-7"
                    : index === 1
                      ? "col-span-4 md:col-span-5 md:mt-16 md:h-[calc(100%-4rem)]"
                      : "col-span-4 md:col-span-5"
                }
              />
            );
          })}
        </div>
        <div className="mt-14">
          <ArrowLink href="/work">All work and case studies</ArrowLink>
        </div>

        <div className="mt-24 md:mt-32">
          <h3 className="t-h3 uppercase">Where I have delivered</h3>
          <ol className="mt-6 grid grid-cols-1 border-t-3 border-l-3 border-ink sm:grid-cols-2 lg:grid-cols-4">
            {datedRoles.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-3 border-r-3 border-b-3 border-ink p-4"
              >
                <span className="t-data">{entry.dates}</span>
                <span className="text-lg leading-tight font-extrabold font-stretch-112%">
                  {entry.company}
                </span>
                <span className="t-small">{entry.title}</span>
                <span className="mt-auto pt-1">
                  <EngagementStamp type={entry.engagement} />
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <ArrowLink href="/experience">Full experience</ArrowLink>
          </div>
        </div>
      </section>

      {/* 4. What I am exploring */}
      <section aria-labelledby="security-title" className="on-dark">
        <div className="section container-x">
          <SectionHeader
            id="security-title"
            title="Now: securing how software ships"
            aside={
              <p className="t-lead t-muted">
                Application security and DevSecOps are my current direction.
                Some of it is already part of my professional work. The rest
                is active practice, and labelled that way.
              </p>
            }
          />

          <div className="grid-12 gap-y-14">
            <div className="col-span-4 md:col-span-6">
              <h3 className="t-h3 flex flex-wrap items-center gap-3">
                Already in my work
                <Stamp tone="solid">Professional</Stamp>
              </h3>
              <ul className="ruled mt-6">
                {securityInPractice.map((item) => (
                  <li key={item.title} className="py-5">
                    <p className="font-[750]">{item.title}</p>
                    <p className="t-muted mt-1">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-4 md:col-span-5 md:col-start-8">
              <h3 className="t-h3 flex flex-wrap items-center gap-3">
                Practising now
                <Stamp tone="dashed">Developing</Stamp>
              </h3>
              <ul className="ruled mt-6">
                {securityCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/security#${category.id}`}
                      className="flex items-center justify-between gap-4 py-3.5 font-bold no-underline transition-colors duration-150 hover:bg-cream hover:text-ink md:px-2"
                    >
                      {category.title}
                      <ArrowRight size={16} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14">
            <Link href="/security" className="btn btn-inverse">
              Security practice
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Writing */}
      <section
        aria-labelledby="writing-title"
        className="section container-x"
      >
        <SectionHeader
          id="writing-title"
          title="Writing"
          aside={
            <p className="t-lead">{writingIntro.description}</p>
          }
        />
        <ul className="ruled">
          {latestArticles.map((article) => (
            <li key={article.slug}>
              <Link
                href={`/articles/${article.slug}`}
                className="grid-12 items-baseline gap-y-2 py-6 no-underline transition-colors duration-150 hover:bg-ink hover:text-cream md:py-8"
              >
                <span className="t-data col-span-4 md:col-span-2 md:pl-3">
                  <time dateTime={article.publishedAt}>
                    {formatArticleDate(article.publishedAt)}
                  </time>
                </span>
                <span className="t-h3 col-span-4 md:col-span-7">
                  {article.title}
                </span>
                <span className="t-data col-span-4 md:col-span-3 md:pr-3 md:text-right">
                  {writingTopicLabels[getArticleNoteType(article)]} ·{" "}
                  {article.readingTime}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ArrowLink href="/articles">All writing</ArrowLink>
        </div>
      </section>

      {/* 5. How to work with me */}
      <section aria-labelledby="close-title" className="container-x pb-24 md:pb-32">
        <div className="frame on-dark grid-12 gap-y-8 bg-charcoal p-6 text-cream md:p-12">
          <h2 id="close-title" className="t-h1 col-span-4 uppercase md:col-span-7">
            Let&apos;s work together
          </h2>
          <div className="col-span-4 self-end md:col-span-5">
            <p className="t-lead">{profile.availability}</p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-4">
              <Link href="/contact" className="btn btn-inverse">
                Start a conversation
                <ArrowRight size={18} />
              </Link>
              <ArrowLink href="/services" className="self-center">
                Freelance and consulting services
              </ArrowLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
