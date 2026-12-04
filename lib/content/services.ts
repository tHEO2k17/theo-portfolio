/**
 * What can be hired for, and the record that supports each offer.
 *
 * Rules:
 * - Every service cites evidence: an experience entry or a project, with a
 *   sentence taken from that record. Tests check every reference resolves.
 * - Echo is not cited: no personal ownership of its backend, frontend or
 *   infrastructure is on record yet.
 * - Borga Money and Banbo are cited only with the scope the owner confirmed
 *   (Borga: end-to-end ownership of the Flutter app; Banbo: solo work across
 *   the development lifecycle). No title, client or dates are on record.
 * - Stride is not cited: no component ownership is on record.
 * - Next.js is not cited until a professional role or project names it.
 * - No availability (part-time, full-time, fixed scope) is stated beyond the
 *   published profile: contract and consulting work, remote.
 * - Security is an emerging specialisation. It is offered only as security
 *   built into engineering work, never as penetration testing, audits or
 *   compliance work.
 */

export type ServiceStatus = "established" | "emerging";

export type ServiceEvidence = {
  /** An experience entry id (links to /experience#id). */
  experienceId?: string;
  /** A project slug (links to its case study, or /work#slug). */
  projectSlug?: string;
  text: string;
};

export type Service = {
  id: string;
  title: string;
  status: ServiceStatus;
  /** The problem a client arrives with. */
  problem: string;
  offer: string[];
  technologies: string[];
  evidence: ServiceEvidence[];
  deliverables: string[];
  /** What this service does not include, where scope could be misread. */
  exclusions?: string;
  /** Article slugs that show how I approach this work. Tests check each resolves. */
  writing?: string[];
};

export const servicesIntro = {
  lead: "Freelance and consulting software engineering for product teams, delivered remotely from Accra, Ghana.",
  detail:
    "More than eight years of delivery across fintech, IoT, enterprise portals, learning platforms and security products, for teams in Ghana, Europe and the United States. Every offer below links to the work that supports it.",
  /** Ghana keeps GMT all year: no daylight saving. */
  timezone:
    "GMT (UTC+0) all year, which covers the European working day and US East Coast mornings.",
  // Part-time, full-time and fixed-scope availability is not on record yet.
  engagements: "Contract and consulting engagements, delivered remotely.",
} as const;

export const services: Service[] = [
  {
    id: "web-and-frontend",
    title: "Web and frontend engineering",
    status: "established",
    problem:
      "Interfaces that are slow on real networks, hard to change, or built differently in every product.",
    offer: [
      "React and TypeScript applications",
      "Frontend architecture and component systems",
      "Framework-agnostic Web Components for portals that embed into other systems",
      "Performance work for users on slow or unstable connections",
    ],
    technologies: ["React", "TypeScript", "Vue", "Angular", "Web Components", "PWAs"],
    evidence: [
      {
        experienceId: "tech11",
        text: "Built modular web portals with JavaScript Web Components for tech11 GmbH of Würzburg, Germany, on a remote freelance contract.",
      },
      {
        experienceId: "nsano",
        text: "Built progressive web apps at Nsano for low-bandwidth connections, with a 35% page load speed improvement.",
      },
      {
        experienceId: "code-raccoon",
        text: "Frontend architecture and React administration components at Code Raccoon.",
      },
    ],
    deliverables: [
      "Code delivered through reviewable pull requests",
      "A component structure the next developer can follow",
      "Load-time measurements before and after any performance work",
    ],
    writing: [
      "how-to-structure-a-react-frontend-so-ui-data-and-state-do-not-collide",
      "how-to-build-offline-first-mobile-features-for-unstable-networks",
    ],
  },
  {
    id: "full-stack",
    title: "Full-stack and backend development",
    status: "established",
    problem:
      "A product that needs its API, data and integrations built properly, not just its screens.",
    offer: [
      "Web applications from database to interface",
      "APIs in NestJS, Node.js, Laravel or .NET",
      "Payment, banking and third-party integrations",
    ],
    technologies: ["Node.js", "NestJS", "Laravel", "C# and .NET", "PostgreSQL", "MongoDB", "REST APIs"],
    evidence: [
      {
        experienceId: "8d-digital",
        text: "At 8D Digital, developed a merchant acquisition platform that cut SME onboarding time by approximately 50% by digitising manual processes, built a mobile payments app with banking API integration, and integrated USSD gateways for transaction processing.",
      },
      {
        experienceId: "juduh",
        text: "Contributed C# and .NET engineering and API integrations for telemetry to Juduh's Mirrored Defense.",
      },
      {
        experienceId: "code-raccoon",
        text: "API work in NestJS and Laravel at Code Raccoon.",
      },
    ],
    deliverables: [
      "A documented API with automated tests",
      "Database schema and migrations",
      "Integration code with its failure cases handled, not just the happy path",
    ],
    writing: [
      "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
      "developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional",
      "tenant-isolation-in-multi-tenant-saas",
    ],
  },
  {
    id: "flutter",
    title: "Flutter and cross-platform apps",
    status: "established",
    problem:
      "One mobile app for iOS and Android that has to handle money, field work or bad connectivity.",
    offer: [
      "Flutter apps for iOS and Android from one codebase",
      "Mobile app architecture and project structure",
      "API and payment integrations",
      "Offline handling for unstable networks",
    ],
    technologies: ["Flutter", "Dart", "Firebase", "REST APIs"],
    evidence: [
      {
        projectSlug: "grundfos-flow",
        text: "Built Flutter mobile apps and web interfaces for field operations on Grundfos Flow, as a consultant.",
      },
      {
        projectSlug: "borga-money",
        text: "Owned the production Flutter app for Borga Money end to end: architecture, features, APIs, state management and deployment workflows, including transaction reliability on unstable networks. It reached production and the app stores, with more than 20,000 users before I left.",
      },
      {
        projectSlug: "banbo",
        text: "Worked solo on Banbo, a platform for comparing and buying vehicle and personal insurance, and handled its development lifecycle through to production and the app stores.",
      },
      {
        experienceId: "nsano",
        text: "Led frontend and mobile development on Nsano fintech products with more than 50,000 active users across West Africa.",
      },
    ],
    deliverables: [
      "Release builds for iOS and Android, ready for store submission",
      "A project structure with tests around the business logic",
      "Release notes and a handover of the build and signing setup",
    ],
    writing: [
      "structuring-large-flutter-applications-using-clean-architecture",
      "how-to-build-offline-first-mobile-features-for-unstable-networks",
      "developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional",
    ],
  },
  {
    id: "cloud-and-devops",
    title: "Cloud, DevOps and CI/CD",
    status: "established",
    problem:
      "Releases that are manual, slow or different on every environment.",
    offer: [
      "CI/CD pipelines with GitHub Actions or Azure DevOps",
      "Containerised deployments with Docker, Kubernetes, Helm and ArgoCD",
      "Quality gates: automated tests and review rules before anything merges",
      "Error monitoring and deployment visibility",
    ],
    technologies: ["GitHub Actions", "Azure DevOps", "Docker", "Kubernetes", "Helm", "ArgoCD", "Azure", "Sentry"],
    evidence: [
      {
        experienceId: "grundfos",
        text: "Built the Grundfos Flow CI/CD pipeline with Azure DevOps, Docker and Kubernetes, cutting release cycle time by about 40% and eliminating environment inconsistencies.",
      },
      {
        experienceId: "juduh",
        text: "Implemented GitHub Actions CI/CD at Juduh, reducing manual deployment effort by over 60%.",
      },
      {
        experienceId: "code-raccoon",
        text: "Established CI/CD workflows, quality gates and deployment practices at Code Raccoon.",
      },
    ],
    deliverables: [
      "Pipeline configuration in your repository, not in a tool only I can reach",
      "A written runbook for releases and rollbacks",
      "Environments built from the same definitions",
    ],
    writing: [
      "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
      "kubernetes-deployments-with-helm-and-argo-cd",
      "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
    ],
  },
  {
    id: "technical-delivery",
    title: "Technical leadership and delivery",
    status: "established",
    problem:
      "A team that ships, but without clear ownership, standards or a release rhythm.",
    offer: [
      "Interim technical lead or head of delivery",
      "Architecture and technology decisions",
      "Engineering standards: branching, code review and QA gates",
      "Hiring, onboarding and mentoring engineers",
    ],
    technologies: ["System architecture", "Code review", "Agile delivery", "Distributed teams"],
    evidence: [
      {
        experienceId: "code-raccoon",
        text: "Head of Technical Delivery at Code Raccoon: led delivery across client work and internal products with a team of 11 engineers, and hired, onboarded and mentored engineers.",
      },
      {
        experienceId: "juduh",
        text: "Technical lead at Juduh: managed five engineers across Accra and Minnesota, introduced QA gates, code review and automated testing, and set branching standards.",
      },
      {
        experienceId: "grundfos",
        text: "Led cross-functional delivery work within the wider Grundfos Project Flow team, across Ghana and Denmark.",
      },
    ],
    deliverables: [
      "Decision records for the architecture choices made",
      "Team standards documented, with the reasons behind them",
      "A documented delivery process the team can run without me",
    ],
    writing: [
      "why-technical-leadership-is-more-than-just-writing-code",
      "how-to-document-engineering-decisions-so-the-team-can-move-faster",
      "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
    ],
  },
  {
    id: "secure-engineering",
    title: "Security built into the engineering",
    status: "emerging",
    problem:
      "Software that should be secure by default, without a separate security project.",
    offer: [
      "OWASP practices applied while building, not after",
      "Token-based authentication (JWT) and secure payment flows",
      "CI/CD pipelines structured so security checks can be added",
    ],
    technologies: ["OWASP practices", "JWT", "GitHub Actions"],
    evidence: [
      {
        experienceId: "nsano",
        text: "Tightened mobile payment flows and data security protocols on Nsano fintech products.",
      },
      {
        experienceId: "juduh",
        text: "Technical lead for Mirrored Defense, a cybersecurity product for active threat detection.",
      },
    ],
    deliverables: [
      "Security treated as part of the engineering work above, not as a separate project",
    ],
    exclusions:
      "Application security and DevSecOps are my developing specialisation. I do not offer penetration testing, formal security audits, vulnerability assessments or compliance certification.",
    writing: [
      "threat-modelling-a-web-application-before-it-ships",
      "authorisation-bugs-that-hide-in-apis",
      "securing-ci-cd-pipelines-and-the-software-supply-chain",
    ],
  },
];

/** How an engagement runs, from first message to handover. */
export const engagementSteps = [
  {
    title: "A first conversation",
    detail:
      "About the problem, the team and the constraints. If I am not the right fit, I will say so.",
  },
  {
    title: "A written scope",
    detail:
      "What I will do, what I will not, and how we will both know it is done.",
  },
  {
    title: "Delivery in agreed milestones",
    detail:
      "Work in your repository and tools, with progress, reviewable deliverables and updates at agreed intervals.",
  },
  {
    title: "A clean handover",
    detail:
      "Documentation and decisions written down, so nothing depends on me staying.",
  },
] as const;
