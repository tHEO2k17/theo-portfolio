import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/site/page-header";
import { StructuredData } from "@/components/structured-data";
import { contactChannels, profile } from "@/lib/content";
import { getPageMetadata } from "@/lib/seo";
import { getWebPageSchema } from "@/lib/structured-data";

const description =
  "Contact Theophilus Paintsil about software engineering, application security or DevSecOps roles, freelance and consulting work, or a collaboration.";

export const metadata = getPageMetadata({
  title: "Contact Theophilus Paintsil",
  description,
  path: "/contact",
});

export default function ContactPage() {
  const email = contactChannels.find((channel) => channel.type === "email");

  return (
    <>
      <StructuredData
        data={getWebPageSchema({
          title: "Contact",
          description,
          path: "/contact",
          breadcrumbs: [
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ],
        })}
      />
      <PageHeader
        title="Contact"
        intro={
          <>
            <p>{profile.availability}</p>
            <p className="mt-4">
              Hiring, looking for a consultant, or want to build something
              together? Send a message or reach me directly. For contract and
              consulting work, the{" "}
              <Link href="/services" className="link font-bold">
                services page
              </Link>{" "}
              sets out what I take on and the work behind each offer.
            </p>
          </>
        }
      />

      <section
        aria-label="Contact options"
        className="container-x pb-24 md:pb-32"
      >
        <div className="grid-12 gap-y-14 border-t-3 border-ink pt-12 md:pt-16">
          <div className="col-span-4 md:col-span-4">
            <h2 className="t-h3 uppercase">Direct</h2>
            <ul className="ruled mt-6">
              {contactChannels.map((channel) => (
                <li key={channel.type}>
                  <a
                    href={channel.href}
                    className="group flex flex-col gap-1 py-4 no-underline transition-colors duration-150 hover:bg-ink hover:px-3 hover:text-cream"
                    {...(channel.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <span className="t-data">{channel.label}</span>
                    <span className="text-lg font-[750] break-all">
                      {channel.value}
                    </span>
                    {channel.href.startsWith("http") ? (
                      <span className="sr-only">(opens in a new tab)</span>
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
            <p className="t-small t-muted mt-8">
              {profile.location}. {profile.workingWith}.
            </p>
          </div>

          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <h2 className="t-h3 mb-6 uppercase">Send a message</h2>
            <ContactForm fallbackEmail={email?.value ?? ""} />
          </div>
        </div>
      </section>
    </>
  );
}
