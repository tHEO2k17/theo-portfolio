import type { ExperienceEntry } from "./types";

/**
 * Professional history, newest first.
 * Story text comes from the previously published site; do not add claims here
 * without the owner's confirmation.
 */
export const experiences: ExperienceEntry[] = [
  {
    id: "code-raccoon",
    company: "Code Raccoon",
    title: "Head of Technical Delivery",
    engagement: "employment",
    start: "2025-06",
    end: "2026-08",
    dates: "Jun 2025 – Aug 2026",
    location: "Accra, Ghana · Hattingen, Germany",
    organizationNote: "Code Raccoon is part of Dicebridge Training GmbH.",
    earlierRoles: [{ title: "Software Engineer", dates: "Jan 2025 – Jun 2025" }],
    summary:
      "Led technical delivery across client work and internal products, including the Ambylon learning platform and its Craft authoring tool.",
    technologies: [
      "React",
      "Vue",
      "NestJS",
      "Laravel",
      "PHP",
      "CI/CD pipelines",
      "GitHub Actions",
      "Docker",
      "System architecture",
      "AI integration",
    ],
    story: {
      context:
        "Code Raccoon delivers software products and client engineering from Accra. Part of Dicebridge Training GmbH, the team ships across internal products and external client work.",
      problem:
        "The company needed stronger delivery standards, clearer architecture ownership, and a team culture that could scale across multiple products without losing quality.",
      responsibilities: [
        "Technical delivery ownership",
        "Frontend architecture",
        "Architecture and technical decisions",
        "Engineering standards",
        "React administration components",
        "API work in NestJS and Laravel",
        "CI/CD quality gates",
        "Team coordination and mentoring",
      ],
      achievements: [
        "Led delivery across client work and internal products, including Ambylon and Ambylon Craft.",
        "Led a team of 11 engineers, at a time when the company planned to scale the team to 40.",
        "Established CI/CD workflows, quality gates and deployment practices.",
        "Hired, onboarded, and mentored engineers.",
        "Set architecture direction for production systems.",
        "Integrated AI capabilities into the product roadmap.",
      ],
      results:
        "Raised the team's execution bar with clearer standards, faster deployment cycles, and stronger ownership across active products and client engagements.",
      lesson: "Strong delivery depends on clear ownership.",
    },
  },
  {
    id: "grundfos",
    company: "Grundfos",
    title: "Senior Cross-Platform Engineer",
    engagement: "consulting",
    start: "2024-02",
    end: "2024-12",
    dates: "Feb 2024 – Dec 2024",
    location: "Remote from Ghana · Bjerringbro, Denmark",
    summary:
      "Consultant on Flow, the enterprise telemetry software for Grundfos ultrasonic water meters.",
    technologies: [
      "Flutter",
      "AngularJS",
      "Go",
      "ESP32",
      "Arduino",
      "MQTT",
      "Mosquitto",
      "Sentry",
      "SNMP",
      "GitHub Actions",
      "Azure DevOps",
      "ArgoCD",
      "Helm",
      "Kubernetes",
      "Docker",
      "Azure",
    ],
    story: {
      context:
        "Grundfos develops water solutions globally. Flow is its enterprise telemetry solution for ultrasonic water meters, used by technicians and operations teams in the field. I worked on the software, not the meter itself.",
      problem:
        "The platform needed mobile, web, cloud, and field device support while connecting hardware, messaging, and monitoring for teams across Ghana and Denmark.",
      responsibilities: [
        "Technical leadership",
        "Cross-platform and mobile development",
        "IoT and field device integration",
        "CI/CD with Azure DevOps, Docker and Kubernetes",
        "Deployment and observability pipelines",
        "Distributed collaboration between Ghana and Denmark",
      ],
      achievements: [
        "Led cross-functional delivery work within the wider Project Flow team.",
        "Built Flutter mobile apps and web interfaces for field operations.",
        "Integrated ESP32 and Arduino devices with MQTT via Mosquitto.",
        "Configured SNMP and MIB readings for operations dashboards.",
        "Built the CI/CD pipeline with Azure DevOps, Docker and Kubernetes, cutting release cycle time by about 40% and eliminating environment inconsistencies.",
        "Designed delivery pipelines with Azure DevOps, ArgoCD, Helm, and GitHub Actions.",
      ],
      results:
        "Helped bring mobile, web and field systems into one operational platform, improved the deployment workflow, and gave operations teams live device and dashboard visibility.",
      lesson: "Operational software must work beyond the office.",
    },
  },
  {
    id: "juduh",
    company: "Juduh",
    title: "Technical Lead",
    engagement: "contract",
    start: "2023-12",
    end: "2024-12",
    dates: "Dec 2023 – Dec 2024",
    location: "Remote · Accra, Ghana and Minnesota, USA",
    summary:
      "Technical lead on Mirrored Defense, Juduh's cybersecurity product, leading a team of five.",
    technologies: [
      "C#",
      ".NET",
      "API integrations",
      "GitHub Actions",
      "CI/CD",
      "Automated testing",
      "OWASP practices",
    ],
    story: {
      context:
        "Juduh builds cybersecurity products for active threat detection. Mirrored Defense was designed to help teams identify and respond to live security risks.",
      problem:
        "The product needed reliable delivery at scale, automated deployments, and a small engineering team working across Accra and Minnesota without losing velocity.",
      responsibilities: [
        "Technical leadership for Mirrored Defense",
        "C# and .NET engineering",
        "API integrations for telemetry",
        "QA gates and code reviews",
        "Branching and engineering standards",
        "Deployment improvements",
      ],
      achievements: [
        "Led the engineering team working on Mirrored Defense.",
        "Managed a team of five engineers.",
        "Contributed C# and .NET engineering, and API integrations for telemetry.",
        "Implemented automated GitHub Actions CI/CD workflows, reducing manual deployment effort by over 60%.",
        "Introduced QA gates, code review and automated testing.",
        "Set branching and engineering standards for the team.",
        "Contributed to the backend architecture for concurrent threat analysis.",
      ],
      results:
        "Reduced manual deployment effort and increased team velocity without compromising stability.",
      lesson: "Teams need clarity more than process.",
    },
  },
  {
    id: "tech11",
    company: "tech11 GmbH",
    title: "Senior Frontend Developer",
    engagement: "freelance",
    start: "2023-08",
    end: "2024-02",
    dates: "Aug 2023 – Feb 2024",
    location: "Remote · Würzburg, Germany",
    summary: "Built enterprise frontend systems with web components.",
    technologies: [
      "Web Components",
      "React",
      "TypeScript",
      "REST APIs",
      "Cloud APIs",
    ],
    story: {
      context:
        "tech11 GmbH builds insurance and enterprise web portals for clients across Germany and international markets. Interfaces must work across multiple client frameworks.",
      problem:
        "Portals needed modular frontends that could integrate with varied client systems while remaining maintainable across a distributed European team.",
      responsibilities: [
        "Frontend architecture",
        "Web component development",
        "API and cloud integration",
        "Agile delivery practices",
      ],
      achievements: [
        "Built modular web portals with JavaScript Web Components.",
        "Integrated third-party APIs and cloud services.",
        "Collaborated with teams across Germany, the US, and Eastern Europe.",
        "Championed sprint planning and structured peer reviews.",
      ],
      results:
        "Delivered framework-agnostic interfaces, improved team throughput, and established frontend patterns that supported long-term maintenance.",
      lesson: "Component systems improve long-term maintenance.",
    },
  },
  {
    id: "nsano",
    company: "Nsano Ghana",
    title: "Software Developer",
    engagement: "employment",
    start: "2020-03",
    end: "2023-08",
    dates: "Mar 2020 – Aug 2023",
    location: "Accra, Ghana",
    summary:
      "Developed fintech products with more than 50,000 active users across West Africa.",
    technologies: [
      "Flutter",
      "React",
      "PWAs",
      "Node.js",
      "OWASP practices",
      "JWT",
      "Payment protocols",
    ],
    story: {
      context:
        "Nsano builds fintech products for mobile payments and financial services across West Africa. Products serve users on variable network connections.",
      problem:
        "Applications needed to perform reliably on low-bandwidth connections while handling sensitive financial data and growing user demand across the region.",
      responsibilities: [
        "Frontend and mobile development leadership",
        "Financial transaction workflows",
        "Payment flow and security protocols",
        "Performance optimisation for mobile users",
        "Junior developer mentorship",
      ],
      achievements: [
        "Led frontend and mobile development on fintech products with more than 50,000 active users across West Africa.",
        "Built PWAs for low-bandwidth connections, with a 35% page load speed improvement.",
        "Tightened mobile payment flows and data security protocols.",
        "Mentored junior developers and introduced coding standards.",
      ],
      results:
        "Improved application performance in challenging network conditions, strengthened payment security, and built engineering practices that outlasted my tenure.",
      lesson: "Security and reliability matter in financial systems.",
    },
  },
  {
    id: "8d-digital",
    company: "8D Digital",
    title: "Software Developer",
    engagement: "employment",
    start: "2018-10",
    end: "2020-02",
    dates: "Oct 2018 – Feb 2020",
    location: "Accra, Ghana",
    summary: "Built mobile payments and merchant onboarding platforms.",
    technologies: [
      "React",
      "Node.js",
      "PHP",
      "Laravel",
      "MongoDB",
      "Firebase",
      "Banking APIs",
      "USSD gateways",
    ],
    story: {
      context:
        "8D Digital builds payment and merchant technology for Ghanaian SMEs. Products connect banking APIs, USSD gateways, and digital onboarding workflows.",
      problem:
        "SMEs needed faster merchant onboarding and reliable real-time payment processing through local banking infrastructure with limited digital tooling.",
      responsibilities: [
        "Full-stack product development",
        "Payment system integration",
        "Merchant platform design",
        "API and gateway connectivity",
      ],
      achievements: [
        "Built a mobile payments app with banking API integration.",
        "Developed a merchant acquisition platform that cut SME onboarding time by approximately 50% by digitising manual processes.",
        "Integrated USSD gateways for transaction processing.",
      ],
      results:
        "Delivered working payment and onboarding products that reduced manual SME processes and enabled real-time financial transactions.",
      lesson: "Good systems reduce operational complexity.",
    },
  },
  {
    id: "persol",
    company: "Persol Systems",
    title: "Frontend Developer",
    engagement: "employment",
    start: "2017-07",
    end: "2018-08",
    dates: "Jul 2017 – Aug 2018",
    location: "Accra, Ghana",
    summary:
      "Built the ESLA oil distribution monitoring portal and worked on HCM, ESS and payroll systems.",
    technologies: ["Angular", "JavaScript", "Cloud hosting"],
    story: {
      context:
        "Persol Systems builds enterprise software for Ghanaian organisations, including human capital management (HCM), employee self-service (ESS) and payroll systems. Operations teams also needed visibility into oil distribution that paper processes could not provide.",
      problem:
        "Distribution tracking relied on manual reporting, leaving operations teams without real-time visibility and slowing response to field issues.",
      responsibilities: [
        "Frontend development",
        "ESLA oil distribution monitoring portal",
        "HCM, ESS and payroll systems",
        "Cloud infrastructure optimisation",
      ],
      achievements: [
        "Built the ESLA web portal for real-time oil distribution monitoring.",
        "Worked on the HCM, ESS and payroll systems.",
        "Delivered visibility tools for operations teams.",
        "Optimised cloud infrastructure for the HCM product.",
        "Improved application responsiveness and running costs.",
      ],
      results:
        "Gave operations teams real-time distribution visibility and improved cloud performance for the HCM product.",
      lesson: "Visibility changes how operations teams make decisions.",
    },
  },
  {
    id: "eicons",
    company: "Eicons Microsystems",
    title: "Systems Administrator and Developer",
    engagement: "apprenticeship",
    start: "2016-01",
    end: "2017-06",
    dates: "Jan 2016 – Jun 2017",
    location: "Accra, Ghana",
    summary: "Installed infrastructure systems and built early web solutions.",
    technologies: [
      "Linux",
      "Windows Server",
      "VPN",
      "PBX systems",
      "CCTV networks",
    ],
    story: {
      context:
        "Eicons Microsystems provides IT infrastructure and software services for commercial clients in Accra. Work spans telephony, surveillance, and custom web delivery.",
      problem:
        "Clients needed reliable on-site infrastructure and simple digital tools, often without existing technical systems or in-house engineering capacity.",
      responsibilities: [
        "Infrastructure installation and configuration",
        "PBX and CCTV network setup",
        "Client web solution development",
        "End-to-end delivery support",
      ],
      achievements: [
        "Installed and configured PBX telephony systems.",
        "Set up CCTV networks for commercial clients.",
        "Built custom web solutions for client needs.",
        "Supported infrastructure delivery from install to handover.",
      ],
      results:
        "Delivered working infrastructure and early web products for clients, building foundational experience in technical delivery and client-facing work.",
      lesson:
        "Every product starts with understanding the environment it runs in.",
    },
  },
];

export function getExperienceById(id: string) {
  return experiences.find((entry) => entry.id === id);
}

/** Roles with dates and a story: the ones safe to feature in previews. */
export function getConfirmedExperience() {
  return experiences.filter((entry) => entry.story !== null);
}

/**
 * Juduh ran alongside tech11 and then Grundfos. The overlap is real and is
 * explained on the Experience page so it does not read as an error.
 */
export const concurrentEngagementsNote =
  "Some engagements ran in parallel. The Juduh contract (Dec 2023 – Dec 2024) ran alongside freelance work for tech11 GmbH until February 2024, and then alongside the Grundfos consultancy from February 2024.";

/** First year of professional work, derived from the data. */
export function getCareerStartYear() {
  const years = experiences
    .map((entry) => entry.start)
    .filter((start): start is string => start !== null)
    .map((start) => Number(start.slice(0, 4)));
  return Math.min(...years);
}
