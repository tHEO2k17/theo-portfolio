import { Fragment } from "react";
import Link from "next/link";
import { contactChannels, profile } from "@/lib/content";
import { contactNav, primaryNav } from "@/lib/navigation";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer on-dark border-t-3 border-ink bg-ink">
      <div className="container-x grid-12 gap-y-12 py-16 md:py-20">
        <div className="col-span-4 md:col-span-6">
          <p className="t-h2 uppercase">{profile.name}</p>
          <p className="mt-5 font-bold">{profile.title}</p>
          <p className="mt-1 font-bold text-grey">
            {/* Lines break only between specialisations, after the dot. */}
            {profile.specialisations.map((item, index) => (
              <Fragment key={item}>
                {index > 0 ? "\u00a0· " : null}
                <span className="whitespace-nowrap">{item}</span>
              </Fragment>
            ))}
          </p>
          <p className="t-muted mt-6 max-w-md">{profile.availability}</p>
        </div>

        <nav
          aria-label="Footer"
          className="col-span-2 md:col-span-3 md:col-start-8"
        >
          <ul className="grid gap-2">
            {[{ href: "/", label: "Home" }, ...primaryNav, contactNav].map(
              (item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link font-[650]">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <ul className="col-span-2 grid content-start gap-2 md:col-span-2">
          {contactChannels.map((channel) => (
            <li key={channel.type}>
              <a
                href={channel.href}
                className="link font-[650]"
                {...(channel.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {channel.label}
                {channel.href.startsWith("http") ? (
                  <span className="sr-only"> (opens in a new tab)</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t-2 border-charcoal">
        <div className="container-x flex flex-col justify-between gap-2 py-5 text-grey sm:flex-row">
          <p className="t-small">
            © {year} {profile.name}
          </p>
          <p className="t-small">{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
