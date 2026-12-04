/**
 * What can be hired for, and the record that supports each offer.
 *
 * Rules:
 * - Every service cites evidence: an experience entry or a project, with a
 *   sentence taken from that record. Tests check every reference resolves.
 * - Echo is not cited: no personal ownership of its backend, frontend or
 *   infrastructure is on record yet.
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
};

export const servicesIntro = {
  lead: "I work with product teams as a freelance software engineer and consultant, remotely from Accra, Ghana.",
  detail:
    "More than eight years of delivery across fintech, IoT, enterprise portals, learning platforms and security products, for teams in Ghana, Europe and the United States. Every offer below links to the work that supports it.",
  /** Ghana keeps GMT all year: no daylight saving. */
  timezone:
    "GMT (UTC+0) all year, which covers the European working day and US East Coast mornings.",
  engagements:
    "Fixed-scope projects, ongoing contracts and consulting, part-time or full-time for a set period.",
} as const;

export const services: Service[] = [
  {
    id: "web-and-frontend",
    title: "Web and frontend engineering",
    status: "established",
    problem:
      "Interfaces that are slow on real networks, hard to change, or built differently in every product.",
    offer: [
      "React, Next.js and TypeScript applications",
      "Frontend architecture and component systems",
      "Framework-agnostic Web Components for portals that embed into other systems",
      "Performance work for users on slow or unstable connections",
    ],
    technologies: ["React", "Next.js", "TypeScript", "Vue", "Angular", "Web Components", "PWAs"],
    evidence: [
      {
        experienceId: "tech11",
        text: "Built modular insurance and enterprise web portals with Web Components for tech11 GmbH in Germany, on a freelance contract.",
      },
      {
        experienceId: "nsano",
        text: "Built progressive web apps at Nsano that cut load times by 35% on low-bandwidth connections.",
      },
      {
        experienceId: "code-raccoon",
        text: "Frontend architecture and React administration components at Code Raccoon.",
      },
    ],
    deliverables: [
      "Working code in your repository, through reviewable pull requests",
      "A component structure the next developer can follow",
      "Load-time measurements before and after any performance work",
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
      "Authentication and authorisation",
    ],
    technologies: ["Node.js", "NestJS", "Laravel", "C# and .NET", "PostgreSQL", "MongoDB", "REST APIs"],
    evidence: [
      {
        experienceId: "8d-digital",
        text: "Built a merchant acquisition platform at 8D Digital that cut SME onboarding time by 50%, with banking API and USSD gateway integrations.",
      },
      {
        projectSlug: "stride",
        text: "Built across the stack for Stride: the Node.js API, React frontend and PostgreSQL data layer, with CI/CD and cloud deployment.",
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
  },
  {
    id: "flutter",
    title: "Flutter and cross-platform apps",
    status: "established",
    problem:
      "One mobile app for iOS and Android that has to handle money, field work or bad connectivity.",
    offer: [
      "Flutter apps for iOS and Android from one codebase",
      "Mobile app architecture that stays readable as screens multiply",
      "API, payment and device integrations",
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
        text: "Lead mobile developer on Borga Money: cross-border remittance with real-time FX, KYC and multi-currency wallets.",
      },
      {
        projectSlug: "banbo",
        text: "Delivered the Banbo insurance app and web platform from zero to launch.",
      },
      {
        experienceId: "nsano",
        text: "Led frontend and mobile development on Nsano fintech products with more than 50,000 active users across West Africa.",
      },
    ],
    deliverables: [
      "App store ready builds for iOS and Android",
      "A project structure with tests around the business logic",
      "Release notes and a handover of the build and signing setup",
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
  },
  {
    id: "technical-delivery",
    title: "Technical leadership and delivery",
    status: "established",
    problem:
      "A team that ships, but without clear ownership, standards or a release rhythm.",
    offer: [
      "Interim technical lead or head of delivery",
      "Architecture and technology decisions, written down",
      "Engineering standards: branching, code review and QA gates",
      "Hiring, onboarding and mentoring engineers",
    ],
    technologies: ["System architecture", "Code review", "Agile delivery", "Distributed teams"],
    evidence: [
      {
        experienceId: "code-raccoon",
        text: "Head of Technical Delivery at Code Raccoon: led a team of 11 engineers across client work and internal products, and hired and onboarded engineers.",
      },
      {
        experienceId: "juduh",
        text: "Technical lead at Juduh: led five engineers across Accra and Minnesota, and introduced QA gates, code review and branching standards.",
      },
      {
        experienceId: "grundfos",
        text: "Led cross-functional delivery work within the wider Grundfos Project Flow team, across Ghana and Denmark.",
      },
    ],
    deliverables: [
      "Decision records for the architecture choices made",
      "Team standards written down, with the reasons behind them",
      "A delivery process the team keeps running after the engagement",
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
      "Token-based authentication and careful payment flows",
      "Pipelines ready to carry security checks",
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
      "Security considered in every change I deliver, as part of the engineering above",
    ],
    exclusions:
      "Application security and DevSecOps are my developing specialisation. I do not offer penetration testing, formal security audits, vulnerability assessments or compliance certification.",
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
    title: "Delivery in small steps",
    detail:
      "Working in your repository and tools, with something reviewable every week.",
  },
  {
    title: "A clean handover",
    detail:
      "Documentation and decisions written down, so nothing depends on me staying.",
  },
] as const;
