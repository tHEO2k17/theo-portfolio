import type { SecurityCategory, SecurityEntry } from "./types";

/**
 * Application Security and DevSecOps practice.
 *
 * To publish new work, add an entry to `securityEntries`. Every entry must say
 * whether it was a lab, personal work or professional work (`context`), so
 * learning is never mistaken for client engagements.
 */
export const securityCategories: SecurityCategory[] = [
  {
    id: "learning",
    title: "Learning",
    description:
      "Structured study: the foundations behind the hands-on work below.",
    topics: ["OWASP Top 10", "Threat modelling", "Secure coding principles"],
  },
  {
    id: "web",
    title: "Web application security",
    description:
      "Finding and fixing the vulnerabilities that ship in ordinary web apps.",
    topics: ["OWASP Top 10", "Burp Suite", "DAST"],
  },
  {
    id: "api",
    title: "API security",
    description:
      "Authentication, authorisation and data exposure in the APIs products depend on.",
    topics: ["API security testing", "Authentication and authorisation"],
  },
  {
    id: "secure-coding",
    title: "Secure coding",
    description:
      "Writing and reviewing code so the vulnerability never reaches a branch.",
    topics: ["Secure code review", "SAST"],
  },
  {
    id: "labs",
    title: "Security labs",
    description:
      "Practical exercises against deliberately vulnerable targets I am authorised to test. Lab work, not client work.",
    topics: ["Burp Suite", "Web and API labs"],
  },
  {
    id: "devsecops",
    title: "DevSecOps automation",
    description:
      "Moving security checks into the pipeline, where my delivery experience already lives.",
    topics: [
      "SAST and DAST in CI",
      "Software composition analysis",
      "Secrets scanning",
      "CI/CD security",
    ],
  },
  {
    id: "cloud",
    title: "Cloud security",
    description:
      "Hardening the containers, clusters and infrastructure code that products run on.",
    topics: [
      "Container security",
      "Infrastructure as Code security",
      "Cloud and Kubernetes security",
    ],
  },
];

/** Where security has already been part of professional delivery. */
export const securityInPractice = [
  {
    experienceId: "juduh",
    title: "Led delivery of a cybersecurity product",
    detail:
      "Technical lead for Mirrored Defense, a threat detection product, with a five-person team, automated CI/CD and code review practice.",
  },
  {
    experienceId: "nsano",
    title: "Payment and data security in fintech",
    detail:
      "Tightened mobile payment flows and data security protocols on products handling sensitive financial data.",
  },
  {
    experienceId: "grundfos",
    title: "Delivery pipelines for production systems",
    detail:
      "Designed release pipelines with Azure DevOps, ArgoCD, Helm and GitHub Actions. The same pipelines are where security checks belong.",
  },
] as const;

/**
 * Current security development: learning, authorised labs and personal
 * practice. Every entry declares its `context`, so none of it can be read as
 * client work. `draft` entries are never rendered; the long-form write-up of
 * the portfolio hardening is drafted in content/drafts/portfolio-hardening.md.
 */
export const securityEntries: SecurityEntry[] = [
  {
    slug: "coursera-cybersecurity",
    title: "Cybersecurity courses on Coursera",
    kind: "learning",
    category: "learning",
    context: "personal",
    date: "Ongoing",
    summary:
      "Structured cybersecurity coursework, taken alongside my engineering work to build the foundations under the practical side. In progress, with no certificate claimed.",
    tools: ["Coursera"],
  },
  {
    slug: "tryhackme-labs",
    title: "Practical labs on TryHackMe",
    kind: "lab",
    category: "labs",
    context: "lab",
    date: "Ongoing",
    summary:
      "Hands-on exercises in TryHackMe's training environments, which exist to be attacked and give permission to do so. Ongoing alongside the coursework.",
    tools: ["TryHackMe"],
  },
  {
    slug: "portfolio-hardening",
    title: "Hardening this portfolio",
    kind: "secure-coding",
    category: "devsecops",
    context: "personal",
    date: "Dec 2026",
    summary:
      "Applied to this site while rebuilding it: runtime dependencies cut from 52 to 6, strict TypeScript with the build-error bypass removed, a Content Security Policy and security headers, a honeypot and input validation on the contact form, and one script that runs typecheck, lint, tests and the build. The security headers, including the Content Security Policy and HSTS, are confirmed on the live site. A GitHub Actions pipeline runs those checks on every pull request, with no default token permissions, actions pinned to commit SHAs, checks for known security advisories in dependencies, and CodeQL static analysis.",
    tools: ["Next.js", "TypeScript", "ESLint", "Vitest", "Netlify"],
  },
];

/** Entries shown on the site. Drafts are never rendered. */
export const publishedSecurityEntries = securityEntries.filter(
  (entry) => !entry.draft,
);
