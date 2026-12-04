import Link from "next/link";
import { ArrowLink } from "@/components/site/arrow-link";
import { ArrowRight } from "@/components/site/icons";
import { Manifest } from "@/components/site/manifest";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeader } from "@/components/site/section-header";
import { Stamp } from "@/components/site/stamp";
import { StructuredData } from "@/components/structured-data";
import {
  engagementSteps,
  getExperienceById,
  getProjectBySlug,
  profile,
  services,
  servicesIntro,
  type ServiceEvidence,
} from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getServicesStructuredData } from "@/lib/structured-data";

const title = "Freelance Software Engineer in Ghana | Theophilus Paintsil";
const description =
  "Remote software engineering from Accra, Ghana: web and frontend, full-stack, Flutter, cloud and DevOps, and technical delivery support for product teams.";

export const metadata = getPageMetadata({
  title,
  description,
  path: "/services",
});

/** Where a piece of evidence lives on the site, and what to call the link. */
function evidenceLink(evidence: ServiceEvidence) {
  if (evidence.projectSlug) {
    const project = getProjectBySlug(evidence.projectSlug);
    if (!project) return null;
    return {
      href: project.caseStudy
        ? `/work/${project.slug}`
        : `/work#${project.slug}`,
      label: project.caseStudy
        ? `${project.title} case study`
        : project.title,
    };
  }
  if (evidence.experienceId) {
    const entry = getExperienceById(evidence.experienceId);
    if (!entry) return null;
    return { href: `/experience#${entry.id}`, label: `${entry.company} role` };
  }
  return null;
}

export default function ServicesPage() {
  return (
    <>
      <StructuredData
        data={getServicesStructuredData({
          title: "Services",
          description,
          path: "/services",
          services,
        })}
      />
      <PageHeader
        title="Services"
        intro={
          <>
            <p>{servicesIntro.lead}</p>
            <p className="mt-4">{servicesIntro.detail}</p>
          </>
        }
      >
        <Manifest
          rows={[
            { label: "Based in", value: profile.location },
            { label: "Time zone", value: servicesIntro.timezone },
            { label: "Engagements", value: servicesIntro.engagements },
            { label: "Works with", value: profile.workingWith },
          ]}
        />
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-4">
          <Link href="/contact" className="btn btn-primary">
            Discuss a project
            <ArrowRight size={18} />
          </Link>
          <Link href="/experience" className="btn btn-secondary">
            Hiring for a role? See my experience
          </Link>
        </div>
      </PageHeader>

      <ol className="container-x pb-20 md:pb-28" aria-label="Services">
        {services.map((service, index) => (
          <li
            key={service.id}
            id={service.id}
            className="grid-12 scroll-mt-28 gap-y-6 border-t-3 border-ink py-10 md:py-14"
          >
            <div className="col-span-4 flex flex-col items-start gap-3 md:col-span-3">
              <p className="t-data font-bold">
                {String(index + 1).padStart(2, "0")}
              </p>
              {service.status === "emerging" ? (
                <Stamp tone="dashed">Developing</Stamp>
              ) : (
                <Stamp tone="solid">Professional record</Stamp>
              )}
            </div>

            <div className="col-span-4 md:col-span-9">
              <h2 className="t-h2">{service.title}</h2>
              <p className="t-lead mt-4 measure">{service.problem}</p>

              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-[750] uppercase font-stretch-115%">
                    What I do
                  </h3>
                  <ul className="list-square mt-3">
                    {service.offer.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-[750] uppercase font-stretch-115%">
                    What you get
                  </h3>
                  <ul className="list-square mt-3">
                    {service.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <h3 className="mt-10 font-[750] uppercase font-stretch-115%">
                Where I have done it
              </h3>
              <ul className="ruled mt-3">
                {service.evidence.map((evidence) => {
                  const link = evidenceLink(evidence);
                  return (
                    <li
                      key={evidence.text}
                      className="flex flex-col gap-2 py-4 md:flex-row md:items-baseline md:justify-between md:gap-8"
                    >
                      <span className="measure">{evidence.text}</span>
                      {link ? (
                        <ArrowLink href={link.href} className="shrink-0">
                          {link.label}
                        </ArrowLink>
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              {service.exclusions ? (
                <p className="mt-8 border-3 border-dashed border-ink p-4 font-[650] measure md:p-5">
                  {service.exclusions}{" "}
                  <Link href="/security" className="link font-bold">
                    What I am practising now
                  </Link>
                  .
                </p>
              ) : null}

              <ul className="tags mt-8" aria-label={`${service.title}: technologies`}>
                {service.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <section
        aria-labelledby="engagement-title"
        className="section section--ruled container-x"
      >
        <SectionHeader
          id="engagement-title"
          title="How an engagement works"
          aside={<p className="t-lead">{servicesIntro.engagements}</p>}
        />
        <ol className="grid grid-cols-1 border-t-3 border-l-3 border-ink sm:grid-cols-2 lg:grid-cols-4">
          {engagementSteps.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-3 border-r-3 border-b-3 border-ink p-5"
            >
              <span className="t-data">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="text-lg leading-tight font-extrabold font-stretch-112%">
                {step.title}
              </h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="services-close-title" className="container-x pb-24 md:pb-32">
        <div className="frame on-dark grid-12 gap-y-8 bg-charcoal p-6 text-cream md:p-12">
          <h2
            id="services-close-title"
            className="t-h1 col-span-4 uppercase md:col-span-7"
          >
            Start with the problem
          </h2>
          <div className="col-span-4 self-end md:col-span-5">
            <p className="t-lead">
              Tell me what you are building and where it is stuck. I will
              reply by email.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-4">
              <Link href="/contact" className="btn btn-inverse">
                Discuss a project
                <ArrowRight size={18} />
              </Link>
              <ArrowLink href="/work" className="self-center">
                Case studies
              </ArrowLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
