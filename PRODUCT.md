# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Engineering recruiters and hiring managers** screening for senior frontend, full-stack, cloud and AppSec/DevSecOps roles. They arrive from LinkedIn, a CV link or search, usually on a laptop during the working day or a phone between meetings, and decide in under a minute whether to read further or reach out.
- **Application Security and DevSecOps teams** checking whether the security direction is backed by practical work.
- **Technical collaborators and consulting clients** looking for evidence of delivery, leadership and architecture judgment.

## Product Purpose

The personal site of Theophilus Paintsil (theopaintsil.online). It establishes him as a **Senior Software Engineer**, with **Technical Delivery · Application Security · DevSecOps** as supporting specialisations: an engineer with 8+ years shipping web, mobile, backend and cloud software who is now moving into secure software engineering. Success means a visitor understands that positioning within one viewport, finds proof of delivery in the work and experience, sees an honest, growing security practice, and contacts him.

## Positioning

An experienced delivery engineer and technical lead (fintech in West Africa, IoT water systems for Grundfos, a cybersecurity product for Juduh, enterprise frontends for tech11) expanding into AppSec and DevSecOps. The security direction is presented as active development backed by labs and practical work, never as an established security architect or penetration tester career.

Identity, confirmed by the owner (2026-12-04), all read from `profile` in `lib/content/profile.ts`:

- Name: "Theophilus Paintsil" in metadata and structured data; displayed as "THEOPHILUS PAINTSIL" (never lowercase styling). The home `h1` carries the strongest type on the site.
- Title: "Senior Software Engineer". Specialisations: "Technical Delivery · Application Security · DevSecOps". This is the reading order everywhere: name, title, specialisations.
- Professional description (Person structured data): "Software engineer with 8+ years of experience building web, mobile and cloud systems, developing deeper expertise in application security and secure software delivery."
- AppSec and DevSecOps are developing specialisations. Never imply years of security experience, penetration testing, formal auditing or certification.

Confirmed by the owner (2026-12-03) and used verbatim across Home, About, Contact, the footer, metadata, Open Graph cards and structured data (all read from `profile` in `lib/content/profile.ts`):

- Headline: "Building software. Securing systems. Improving how technology ships."
- Intro: "I build web, mobile and cloud software and lead the teams and pipelines that ship it. Application security and DevSecOps are my developing specialisations, built on that engineering background."
- Availability: "Open to senior engineering and technical delivery roles, remote, hybrid or with international teams, and to consulting and contract engagements. In security, to application security and DevSecOps roles that build on an engineering background."
- Security closing: "I am looking for teams where delivery experience counts and security depth can grow."

## Operating Context

- Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. Deployed on Netlify with `@netlify/plugin-nextjs`.
- Content lives in TypeScript data files under `lib/content/` and `content/articles/`; no CMS.
- Contact enquiries go through Netlify Forms (confirmed 2026-12-03), plus email, LinkedIn and GitHub.

## Capabilities and Constraints

- Routes: Home, About, Experience, Work (with case studies), Services, Security, Engineering, Writing (articles), Contact.
- Services (`/services`) is the one page for freelance and consulting intent. Every offer cites a role or professional project from the record; security is shown as a developing specialisation and explicitly excludes penetration testing, audits and compliance work. No pricing, testimonials, client logos or per-country landing pages.
- Education: the BSc Information Technology at Ghana Technology University College was not completed (106 of 140 credits). Never present it as awarded.
- Each role must state its engagement type: employment, consulting, contract, freelance contract or apprenticeship. Some engagements ran concurrently (Juduh with tech11, then with Grundfos); the overlap is intentional and explained on the Experience page.
- Each project must state its kind: professional work, client project, consulting, contract, internal product, personal project or experiment. Not every project is a public product, and proposals are never presented as delivered.
- Security content must separate learning, labs and practice from professional client work.
- Do not invent project descriptions, outcomes, metrics, employers, technologies or responsibilities. Facts that are not on record are omitted from the site, never shown as placeholders, and logged in `CONTENT-REVIEW.md`.
- Confidential: the NOC proof of concept's client is never named, and Echo's client and its private audit findings are never published.
- Phone number and WhatsApp are not shown publicly (confirmed 2026-12-03).
- Domain: <https://theopaintsil.online>. Social: linkedin.com/in/theopaintsil, github.com/tHEO2k17.

## Brand Commitments

- Visual direction pinned by the owner: minimal neobrutalism. Palette derived from his portrait: near black `#090909`, charcoal `#242424`, warm cream `#F4F0E8`, muted grey `#A6A6A6`. Square corners by default, hard borders, offset shadows, deliberate asymmetry, bold editorial type, minimal purposeful motion.
- Avoid: generic portfolio templates, glassmorphism, gradients, rounded cards, decorative icons, floating elements, stock photography, logo walls, AI-looking illustrations.
- Voice: direct, credible, specific. Not a CV pasted into a website. No hype.

## Evidence on Hand

- Portrait: `public/theophilus-portrait.jpg` (2048x1805, black background, black t-shirt, round metal glasses).
- Experience: nine positions at eight organisations, with dates and engagement types confirmed by the owner, in `lib/content/experience.ts`. Code Raccoon (Software Engineer, then Head of Technical Delivery) ended in August 2026.
- Four metrics from the previously published site, each kept with its own organisation: Nsano ("35% page load speed improvement", wording kept until the measurement is verified), 8D Digital (SME onboarding cut by approximately 50%), Grundfos (release cycle time cut by about 40%), Juduh (manual deployment effort cut by over 60%). They are self-reported, not audited.
- Case studies: Grundfos Flow (consulting) and Mirrored Defense (contract).
- Projects with confirmed detail but no case study: Ambylon and Ambylon Craft (Code Raccoon; team builds, with the owner's leadership role stated separately), Echo (ongoing client project), NOC Power Monitoring and Ticketing (proposal and proof of concept), Bɔdo (personal product). Plus Borga Money, MoveGH, Stride, Banbo, Pamo and Tekora AI (`lib/content/projects.ts`).
- 15 published articles (`content/articles/`), kept (confirmed 2026-12-03). They use generated Open Graph cards; the stock cover photos were removed.
- Education and recognition in `lib/content/profile.ts`.
- Security development: Coursera cybersecurity courses and TryHackMe labs, both ongoing, with no certifications; plus this site's hardening as personal practice, summarised on `/security` from controls verified in the code. The long-form write-up stays a draft in `content/drafts/`. No security assessments, no testimonials, no client logos.

## Product Principles

1. Honest positioning beats impressive positioning: label every engagement and every security item for what it is.
2. Proof before claims: delivery evidence (roles, systems, decisions) carries the credibility, not adjectives.
3. Room to grow: the Security and Writing areas must take new work without a redesign.
4. A recruiter's first minute decides: positioning, proof and contact must be reachable immediately on every viewport.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, visible focus, full keyboard navigation, reduced-motion support, semantic HTML.
