# theopaintsil.online

Personal site of Theophilus Paintsil, Senior Software Engineer: Technical Delivery, Application Security and DevSecOps.

Next.js 16 (App Router, fully static), React 19, TypeScript (strict), Tailwind CSS 4. Deployed on Netlify.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint (next core-web-vitals + typescript)
pnpm test         # vitest: content integrity, contact validation, routes, SEO and structured data
pnpm build        # production build, type-checked
pnpm check        # all of the above, in order
```

## Where things live

| What | Where |
| --- | --- |
| Profile, about copy, contact channels | `lib/content/profile.ts` |
| Roles and dates | `lib/content/experience.ts` |
| Projects and case studies | `lib/content/projects.ts` |
| Skills by discipline | `lib/content/skills.ts` |
| Security categories and published work | `lib/content/security.ts` |
| Services and the evidence behind each | `lib/content/services.ts` |
| Sitemap dates | `lib/routes.ts` (`lastModified`, updated by hand with the content) |
| Articles | `content/articles/` |
| Design tokens and primitives | `app/globals.css` (documented in `DESIGN.md`) |
| Shared components | `components/site/` |
| Open Graph image renderer | `lib/og.tsx` (fonts in `assets/fonts`) |
| Outstanding content questions | `CONTENT-REVIEW.md` (owner-only, git-ignored, kept local) |
| Editor rules for Cursor | `.cursor/rules/design-system.mdc` (mirrors `DESIGN.md`) |

### Adding work

- **A case study:** fill in `caseStudy` (problem, contribution, outcomes, plus optional architecture, decisions, challenges) on a project. The page `/work/<slug>`, its Open Graph card and its sitemap entry are generated automatically.
- **Project detail without a case study:** fill in `details` (titled lists of confirmed facts) and, where scope could be misread, a one-line `scopeNote`. The project then appears as a full row under "Platforms and client work" or "My own projects" on `/work`, anchored at `/work#<slug>`.
- **Skill evidence:** a professional skill links to the roles (`usedAt`) or professional projects (`usedOn`) whose records name it. Without either, it appears in the "Also used professionally" line. Personal projects never count as evidence.
- **A security lab, course or write-up:** add an entry to `securityEntries` with `context: "lab" | "personal" | "professional"`. It appears under "Where I am now" on `/security`, labelled to match the page legend. `draft: true` keeps an entry off the site entirely. The tests reject entries without a valid context or category, and any claim of a certification. Unpublished long-form drafts live in `content/drafts/`, which is git-ignored and kept local.
- **A service:** add it to `services` in `lib/content/services.ts`. Each one needs evidence: an `experienceId` or professional `projectSlug` plus a sentence taken from that record. The tests reject evidence that does not resolve, personal projects as evidence, and security claims (penetration testing, audits, compliance) outside the `emerging` entry's exclusions.
- **Search metadata:** each page sets `const description` (70–160 characters, unique; tests enforce both) and a title. A title that already contains the site name is used as written; otherwise the layout adds " | Theophilus Paintsil". When a page's content changes, update its `lastModified` in `lib/routes.ts`.
- **Missing facts:** leave them out. Nothing on the site flags a gap; record open questions in `CONTENT-REVIEW.md`.
- **Fonts:** Archivo and Martian Mono come from `next/font/google`. The open o in Bɔdo comes from `app/fonts/archivo-open-o.woff2` (see `app/fonts/README.md`).

## Deployment (Netlify)

`netlify.toml` builds with `@netlify/plugin-nextjs`, as before. The secrets-scan exemption for the old Mapbox and Calendly keys was removed because nothing reads them now.

1. Push to the branch Netlify deploys from. Netlify runs `npm run build`. With `pnpm-lock.yaml` present it installs with pnpm.
2. **Contact form:** Netlify detects the form from `public/__forms.html` at deploy time. After the first deploy:
   - Check that **Site configuration > Forms** lists a form called `contact`. Form detection must be enabled.
   - Add an email notification under **Forms > Form notifications**.
   - Submit a test message from `/contact` and confirm it arrives.
3. **Environment variables:** none are required. `NEXT_PUBLIC_MAPBOX_TOKEN` and `NEXT_PUBLIC_CALENDLY_URL` are no longer used and can be removed from Netlify and `.env.local`.
4. **Security headers** (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP) are set in `next.config.mjs`. After deploying, check them with `curl -sI https://theopaintsil.online/` or securityheaders.com.
5. Old URLs `/practice` and `/process` permanently redirect to `/about`, `/projects` to `/work`, and `/writing` to `/articles`.

## Notes

- `script-src` allows `'unsafe-inline'` because Next.js injects inline bootstrap scripts. Removing it requires nonce-based CSP, which turns every page dynamic. That trade-off isn't worth it for a static site with no user-generated content.
- Article diagrams use Mermaid, loaded on demand only on articles that contain a diagram.
