import type { Project, ProjectKind } from "./types";

/**
 * Projects and products. Descriptions come from the previously published site,
 * the related experience entry, or details the owner confirmed. Nothing here
 * should claim more than that: no invented dates, clients, metrics or links.
 * Unknown facts (dates, status, role, links) are left out, not guessed.
 * Open questions for the owner live in CONTENT-REVIEW.md, never on the site.
 */
export const projects: Project[] = [
  {
    slug: "grundfos-flow",
    title: "Grundfos Flow",
    kind: "consulting",
    status: "delivered",
    role: "Senior Cross-Platform Engineer",
    organisation: "Grundfos",
    experienceId: "grundfos",
    domain: ["IoT", "Water", "Mobile", "Cloud"],
    summary:
      "Enterprise telemetry software for Grundfos ultrasonic water meters, across mobile, web, device messaging and delivery.",
    overview:
      "Grundfos makes the ultrasonic flowmeter. Flow is the enterprise telemetry software around it, used by technicians and operations teams to manage and monitor the meters remotely. I worked on it as a consultant in a distributed team across Ghana and Denmark, on the Flutter mobile apps, web interfaces, device messaging and the delivery pipeline. I did not design the hardware, and the wider product belongs to Grundfos.",
    reference: {
      label: "The Grundfos flowmeter (official product page)",
      href: "https://product-selection.grundfos.com/gh/products/grundfos-flowmeter",
    },
    technologies: [
      "Flutter",
      "AngularJS",
      "Go",
      "ESP32",
      "Arduino",
      "MQTT",
      "Mosquitto",
      "SNMP",
      "Sentry",
      "Azure DevOps",
      "Docker",
      "Kubernetes",
      "Helm",
      "ArgoCD",
      "Azure",
    ],
    featured: true,
    caseStudy: {
      problem:
        "The platform needed mobile, web, cloud and field device support while connecting hardware, messaging and monitoring for teams across Ghana and Denmark.",
      contribution: [
        "Led cross-functional delivery work within the wider Project Flow team.",
        "Built Flutter mobile apps and web interfaces for field operations.",
        "Integrated ESP32 and Arduino devices with MQTT via Mosquitto.",
        "Configured SNMP and MIB readings for operations dashboards.",
        "Built the CI/CD pipeline with Azure DevOps, Docker and Kubernetes, and designed delivery with ArgoCD, Helm and GitHub Actions.",
      ],
      architecture:
        "At a high level: ESP32 and Arduino field devices were integrated over MQTT through a Mosquitto broker, and SNMP and MIB readings fed the operations dashboards. Technicians and operations teams worked through Flutter mobile apps and web interfaces. Releases went through Azure DevOps and GitHub Actions pipelines using Docker, Kubernetes, Helm and ArgoCD, with Sentry for error monitoring. Detailed design is not published.",
      outcomes:
        "Helped bring mobile, web and field systems into one operational platform. The new CI/CD pipeline cut release cycle time by about 40% and eliminated environment inconsistencies, and operations teams gained live device and dashboard visibility.",
      writing: [
        "kubernetes-deployments-with-helm-and-argo-cd",
        "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
        "structuring-large-flutter-applications-using-clean-architecture",
        "how-to-build-offline-first-mobile-features-for-unstable-networks",
      ],
    },
  },
  {
    slug: "mirrored-defense",
    title: "Mirrored Defense",
    kind: "contract",
    status: "delivered",
    role: "Technical Lead",
    organisation: "Juduh",
    experienceId: "juduh",
    domain: ["Cybersecurity", "Backend"],
    summary:
      "Juduh's cybersecurity product for active threat detection, where I led a team of five.",
    overview:
      "Mirrored Defense is a Juduh threat detection product designed to help teams identify and respond to live security risks. I was its technical lead on a contract engagement: I led five engineers across Accra and Minnesota, contributed C# and .NET engineering and API integrations for telemetry, and set the team's quality gates, branching standards and deployment practices. The platform was a team effort and belongs to Juduh.",
    technologies: [
      "C#",
      ".NET",
      "API integrations",
      "GitHub Actions",
      "CI/CD",
      "Automated testing",
      "OWASP practices",
    ],
    featured: true,
    caseStudy: {
      problem:
        "The product needed reliable delivery, automated deployments, and a small engineering team working across two continents without losing velocity.",
      contribution: [
        "Led the engineering team working on Mirrored Defense, a team of five.",
        "Contributed C# and .NET engineering, and API integrations for telemetry.",
        "Introduced QA gates, code review and automated testing.",
        "Set branching and engineering standards for the team.",
        "Implemented automated GitHub Actions CI/CD workflows.",
        "Contributed to the backend architecture for concurrent threat analysis.",
      ],
      outcomes:
        "Automated GitHub Actions CI/CD workflows reduced manual deployment effort by over 60%, and the review and QA practices increased team velocity without compromising stability.",
      writing: [
        "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
        "securing-ci-cd-pipelines-and-the-software-supply-chain",
        "why-technical-leadership-is-more-than-just-writing-code",
      ],
    },
  },
  {
    slug: "ambylon",
    title: "Ambylon",
    kind: "professional",
    role: null,
    organisation: "Code Raccoon",
    experienceId: "code-raccoon",
    domain: ["Learning", "Web", "Mobile"],
    summary:
      "Digital learning platform for modular, immersive 2D and 3D learning, with SCORM compatibility and a mobile app.",
    overview:
      "Ambylon is a digital learning platform I worked on through Code Raccoon, part of Dicebridge Training, where I led a team of 11 engineers. My part was the engineering leadership: architecture decisions, team coordination, performance improvements, deployment management and engineering standards.",
    scopeNote:
      "The platform list describes the product, not features I built myself. My own work is the second list.",
    details: [
      {
        title: "The platform",
        items: [
          "Ambylon 2D and 3D, with immersive learning",
          "Modular digital learning",
          "Extensible 3D modules",
          "SCORM compatibility",
          "Role-based access control",
          "Learner progress tracking",
          "Accessibility improvements against WCAG",
          "Improvements to the legacy platform",
          "Mobile learning through Ambylon 2D Mobile",
        ],
      },
      {
        title: "My responsibilities",
        items: [
          "Engineering leadership",
          "Architecture decisions",
          "Team coordination",
          "Performance improvements",
          "Deployment management",
          "Engineering standards",
        ],
      },
    ],
    technologies: [],
    featured: true,
  },
  {
    slug: "ambylon-craft",
    title: "Ambylon Craft",
    kind: "professional",
    role: null,
    organisation: "Code Raccoon",
    experienceId: "code-raccoon",
    domain: ["Learning", "Authoring", "Web"],
    summary:
      "Multi-user content authoring and publishing tool in the Ambylon ecosystem, for creating and publishing courses.",
    overview:
      "Craft is where courses are made; Ambylon is where learners take them. It is a separate product in the same ecosystem, which I worked on through Code Raccoon, part of Dicebridge Training. My part combined technical leadership, architecture decisions and team coordination with hands-on engineering.",
    scopeNote:
      "Craft was a team build. The engineering list is the team's work, not features I built alone; my own part is listed separately.",
    details: [
      {
        title: "The product",
        items: [
          "Multi-user course authoring",
          "Content creation and media handling",
          "Structured content pipelines",
          "Role-based lifecycle management",
          "Course publishing",
          "Live collaboration",
        ],
      },
      {
        title: "Engineering (team)",
        items: [
          "Frontend and backend engineering",
          "Real-time collaboration over WebSockets",
          "Authentication",
          "Database integration",
          "Refactoring and deployment",
        ],
      },
      {
        title: "My part",
        items: [
          "Technical leadership",
          "Architecture decisions",
          "Coordinating the engineering team",
          "Hands-on engineering alongside the team",
        ],
      },
    ],
    technologies: ["WebSockets"],
    featured: false,
  },
  {
    slug: "echo",
    title: "Echo",
    kind: "client",
    status: "in-progress",
    role: null,
    domain: ["SaaS", "Customer experience"],
    summary:
      "Multi-tenant B2B SaaS that collects customer feedback across branches and devices and helps businesses win back unhappy customers.",
    overview:
      "Echo helps businesses collect customer feedback across their branches and devices, spot dissatisfied customers early and manage their recovery. It is an ongoing client engineering engagement, built as a multi-tenant SaaS platform, and it is still in development.",
    details: [
      {
        title: "The platform",
        items: [
          "Tenant and company management",
          "Branches and manager accounts",
          "Device registration",
          "Configurable feedback questions",
          "Digital and kiosk feedback collection",
          "Low-rating detection with at-risk customer recovery workflows",
          "Dashboards and analytics",
          "Self-service Paystack subscriptions, invoices and receipts",
          "Super admin operations",
          "Branding and storage management",
        ],
      },
      {
        title: "Architecture",
        items: [
          "NestJS and TypeScript backend, using Prisma and CQRS",
          "PostgreSQL",
          "Nuxt 4 and Vue frontend, using MVVM and TanStack Query, styled with Tailwind CSS",
          "Google Cloud: Cloud Run, Cloud SQL, Cloud Storage and Secret Manager",
          "Paystack for payments",
        ],
      },
    ],
    technologies: [
      "NestJS",
      "TypeScript",
      "Prisma",
      "CQRS",
      "PostgreSQL",
      "Nuxt 4",
      "Vue",
      "TanStack Query",
      "Tailwind CSS",
      "Google Cloud Run",
      "Cloud SQL",
      "Paystack",
    ],
    featured: false,
  },
  {
    slug: "noc-power-monitoring",
    title: "NOC Power Monitoring and Ticketing",
    kind: "client",
    status: "proof-of-concept",
    role: null,
    domain: ["Infrastructure monitoring", "Operations"],
    summary:
      "Proposed platform for monitoring power infrastructure across many sites, with a proof of concept built on simulated telemetry.",
    overview:
      "A client proposal for centralised monitoring and management of power infrastructure across multiple locations, with alerts that open and track tickets automatically. A proof of concept demonstrated the core flow.",
    scopeNote:
      "The first list is the proposed platform. The second is what the proof of concept demonstrated, on simulated SNMP telemetry. Not every proposed capability was built.",
    details: [
      {
        title: "Proposed platform",
        items: [
          "Power source, battery, load and fuel monitoring",
          "Regional and national dashboards",
          "SNMP-based telemetry collection",
          "Geospatial view of the infrastructure",
          "Threshold-based alerts",
          "Automatic ticket creation and tracking",
          "Reporting and historical data",
          "Role-based access control",
          "Offline handling and mobile access",
          "API integrations",
        ],
      },
      {
        title: "Proof of concept",
        items: [
          "Simulated SNMP telemetry",
          "Monitoring across multiple sites",
          "Geospatial visibility",
          "Alerts",
          "Automatic ticketing",
          "Offline handling",
        ],
      },
    ],
    technologies: ["NestJS", "Prisma", "PostgreSQL", "SNMP simulator", "Mapbox GL"],
    featured: false,
  },
  {
    slug: "borga-money",
    title: "Borga Money",
    kind: "professional",
    status: "live",
    // No formal title is on record, so none is shown.
    role: null,
    domain: ["Fintech", "Mobile"],
    summary:
      "Cross-border remittance for Ghanaians abroad: FX, KYC and multi-currency wallets.",
    overview:
      "Cross-border remittance platform helping Ghanaians in the diaspora send money home. I owned the production Flutter application end to end: architecture, features, APIs, state management and deployment workflows. I addressed transaction reliability under unstable network conditions. The product reached production and the app stores, and had more than 20,000 users before I left.",
    technologies: ["Flutter"],
    url: "https://borga.money/home",
    featured: true,
  },
  {
    slug: "movegh",
    title: "MoveGH",
    kind: "professional",
    status: "live",
    role: "Mobile Developer",
    domain: ["Fintech", "Mobile"],
    summary: "Transfers, bill payments and escrow in Ghana.",
    overview:
      "Fintech app for cross-border money transfers, bill payments and escrow services, integrated with local payment rails and USSD gateways.",
    technologies: ["Flutter", "Firebase", "USSD gateways", "Payments"],
    url: "https://movegh.com/",
    featured: false,
  },
  {
    slug: "stride",
    title: "Stride",
    kind: "professional",
    status: "live",
    // No role or component ownership is on record, so none is shown.
    role: null,
    domain: ["Social", "Sports"],
    summary: "Social platform connecting people with shared sports interests.",
    overview:
      "A social platform connecting people with shared sports interests.",
    technologies: [],
    url: "https://connectwithstride.com/",
    featured: false,
  },
  {
    slug: "banbo",
    title: "Banbo",
    kind: "professional",
    status: "live",
    role: "Mobile and Web Developer",
    domain: ["Insurtech", "Mobile", "Web"],
    summary: "Compare and buy vehicle and personal insurance.",
    overview:
      "Insurtech platform for comparing and purchasing vehicle and personal insurance. I worked on it solo and handled its development lifecycle, and the product reached production and the app stores.",
    technologies: ["React", "Flutter", "Node.js", "PostgreSQL"],
    url: "https://banbo.insure/home",
    featured: false,
  },
  {
    slug: "pamo",
    title: "Pamo",
    kind: "professional",
    // No status: pamo.app did not respond on 4 Dec 2026. Restore "live" once verified.
    role: "Mobile Developer",
    domain: ["Marketplace", "Mobile"],
    summary: "Reverse marketplace: buyers post requests, sellers respond.",
    overview:
      "Reverse marketplace shopping app where buyers post requests and sellers make offers, flipping the usual e-commerce model to give buyers control. Built with Flutter and Firebase.",
    technologies: ["Flutter", "Firebase"],
    url: "https://pamo.app/home",
    featured: false,
  },
  {
    slug: "bodo",
    title: "Bɔdo",
    kind: "personal",
    status: "in-progress",
    role: null,
    domain: ["Mobility", "Mobile"],
    summary:
      "Ghanaian ride-hailing and shared-journey platform, with a first pilot planned for Takoradi.",
    overview:
      "Bɔdo is my own product initiative: ride-hailing and shared journeys for Ghana, with passenger and driver apps, cost splitting and mobile money, wrapped in a playful, friendly Ghanaian identity. The initial pilot targets Takoradi, with plans to expand into the Central Region. It is here as an example of product thinking, system design and architecture.",
    details: [
      {
        title: "The product",
        items: [
          "Passenger and driver apps",
          "Independent drivers and fleet owners",
          "Ride-hailing and dispatch",
          "Shared journeys with cost splitting and seat reservations",
          "Preferred zones for drivers",
          "Smart Pickup Agreement: a structured agreement between passenger and driver on where to meet",
          "Points and rewards",
          "MTN Mobile Money, Telecel Cash and cash payments",
          "Offline resilience",
        ],
      },
      {
        title: "Architecture",
        items: [
          "Flutter passenger and driver apps with Flutter Hooks, Riverpod and Chopper",
          "NestJS backend with CQRS, built as a modular monolith",
          "PostgreSQL with PostGIS",
          "Redis and background jobs",
          "Clean Architecture, domain-driven design, SOLID, MVVM and the repository pattern",
          "Test-driven development",
          "WCAG 2.0 AA accessibility target",
        ],
      },
    ],
    technologies: ["Flutter", "Riverpod", "NestJS", "PostgreSQL", "PostGIS", "Redis"],
    featured: false,
  },
  {
    slug: "tekora",
    title: "Tekora AI",
    kind: "personal",
    status: "in-progress",
    role: null,
    domain: ["AI", "Developer tooling"],
    summary: "AI tools for developer productivity and workflow automation.",
    overview:
      "Tekora AI is an AI engineering project I am building independently, focused on developer productivity and intelligent workflow automation.",
    technologies: ["LLMs", "Workflow automation"],
    featured: false,
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

/** Projects with enough confirmed detail to describe. */
export function getDescribedProjects() {
  return projects.filter((project) => project.summary !== null);
}

export function getFeaturedProjects() {
  return projects.filter((project) => project.featured);
}

export function getCaseStudyProjects() {
  return projects.filter((project) => project.caseStudy !== undefined);
}

const kindOrder: ProjectKind[] = [
  "consulting",
  "contract",
  "client",
  "professional",
  "internal",
  "personal",
  "experiment",
];

export function sortProjectsByKind(list: Project[]) {
  return [...list].sort(
    (a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind),
  );
}
