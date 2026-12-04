import type { SkillGroup } from "./types";

/**
 * Capabilities grouped by discipline.
 * `professional` = used in paid work. `usedAt` lists experience ids and
 * `usedOn` lists professional (client or employer) project slugs, each only
 * where that role or project record names the technology. A professional skill
 * with neither is shown as "also used professionally" without attribution.
 * `developing` = an active learning area, never presented as professional
 * experience. `personal` = personal projects or independent learning only:
 * listed separately, never with an employer or project, and kept off the home
 * page. Personal projects never count as evidence here.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "Frontend engineering",
    description:
      "Interfaces for fintech, insurance portals and operations tools, from component systems to low-bandwidth PWAs.",
    skills: [
      { name: "React", level: "professional", usedAt: ["code-raccoon", "tech11", "nsano", "8d-digital"], usedOn: ["banbo"] },
      { name: "Next.js", level: "professional" },
      { name: "TypeScript", level: "professional", usedAt: ["tech11"], usedOn: ["echo"] },
      { name: "JavaScript", level: "professional", usedAt: ["tech11", "persol"] },
      { name: "Angular", level: "professional", usedAt: ["persol", "grundfos"] },
      { name: "Vue", level: "professional", usedAt: ["code-raccoon"], usedOn: ["echo"] },
      { name: "Nuxt", level: "professional", usedOn: ["echo"] },
      { name: "Tailwind CSS", level: "professional", usedOn: ["echo"] },
      { name: "Web Components", level: "professional", usedAt: ["tech11"] },
      { name: "Progressive web apps", level: "professional", usedAt: ["nsano"] },
    ],
  },
  {
    id: "backend",
    title: "Backend and data",
    description:
      "APIs, payment and banking integrations, and the data stores behind them.",
    skills: [
      { name: "Node.js", level: "professional", usedAt: ["nsano", "8d-digital"], usedOn: ["banbo"] },
      { name: "NestJS", level: "professional", usedAt: ["code-raccoon"], usedOn: ["echo", "noc-power-monitoring"] },
      { name: "Python", level: "professional" },
      { name: "Go", level: "professional", usedAt: ["grundfos"] },
      { name: "C# and .NET", level: "professional", usedAt: ["juduh"] },
      { name: "PHP and Laravel", level: "professional", usedAt: ["code-raccoon", "8d-digital"] },
      { name: "PostgreSQL", level: "professional", usedOn: ["echo", "noc-power-monitoring", "banbo"] },
      { name: "Prisma", level: "professional", usedOn: ["echo", "noc-power-monitoring"] },
      { name: "MySQL", level: "professional" },
      { name: "MongoDB", level: "professional", usedAt: ["8d-digital"] },
      { name: "SQL Server", level: "professional" },
      { name: "Firebase", level: "professional", usedAt: ["8d-digital"], usedOn: ["movegh", "pamo"] },
      { name: "Real-time with WebSockets", level: "professional", usedOn: ["ambylon-craft"] },
      { name: "FastAPI", level: "professional" },
      { name: "Drizzle", level: "professional" },
      { name: "Zod", level: "professional" },
    ],
  },
  {
    id: "mobile",
    title: "Mobile engineering",
    description:
      "Cross-platform apps for payments, remittance and field operations.",
    skills: [
      { name: "Flutter", level: "professional", usedAt: ["grundfos", "nsano"], usedOn: ["borga-money", "movegh", "banbo", "pamo"] },
      { name: "Dart", level: "professional", usedAt: ["grundfos", "nsano"] },
      { name: "Kotlin", level: "professional" },
      { name: "Offline-first patterns", level: "professional", usedAt: ["nsano"] },
      { name: "Device integration (ESP32, MQTT)", level: "professional", usedAt: ["grundfos"] },
    ],
  },
  {
    id: "cloud",
    title: "Cloud and infrastructure",
    description:
      "Containerised services, cluster deployments and the monitoring that keeps them honest.",
    skills: [
      { name: "Azure", level: "professional", usedAt: ["grundfos"] },
      { name: "Docker", level: "professional", usedAt: ["code-raccoon", "grundfos"] },
      { name: "Google Cloud (Cloud Run, Cloud SQL, Secret Manager)", level: "professional", usedOn: ["echo"] },
      { name: "AWS", level: "personal" },
      { name: "Kubernetes", level: "professional", usedAt: ["grundfos"] },
      { name: "Helm", level: "professional", usedAt: ["grundfos"] },
      { name: "Prometheus and Grafana", level: "professional" },
      { name: "ELK stack", level: "professional" },
      { name: "Sentry", level: "professional", usedAt: ["grundfos"] },
      { name: "Linux and Windows Server", level: "professional", usedAt: ["eicons"] },
    ],
  },
  {
    id: "delivery",
    title: "Architecture and delivery",
    description:
      "Setting direction, keeping teams unblocked and making releases routine.",
    skills: [
      { name: "System architecture", level: "professional", usedAt: ["code-raccoon"] },
      { name: "API design and integrations", level: "professional", usedAt: ["8d-digital", "tech11"] },
      { name: "Clean Architecture and SOLID", level: "professional" },
      { name: "CQRS", level: "professional", usedOn: ["echo"] },
      { name: "Monorepos with PNPM and Turborepo", level: "professional" },
      { name: "Technical leadership", level: "professional", usedAt: ["code-raccoon", "juduh", "grundfos"] },
      { name: "Code review practice", level: "professional", usedAt: ["juduh", "tech11"] },
      { name: "Hiring and mentoring", level: "professional", usedAt: ["code-raccoon", "nsano"] },
      { name: "Agile delivery", level: "professional", usedAt: ["tech11"] },
    ],
  },
  {
    id: "appsec",
    title: "Application security",
    description:
      "Security work that has been part of shipping products, plus the areas I am actively developing.",
    skills: [
      { name: "OWASP practices in delivery", level: "professional", usedAt: ["juduh", "nsano"] },
      { name: "Payment and data security", level: "professional", usedAt: ["nsano"] },
      { name: "Token-based auth (JWT)", level: "professional", usedAt: ["nsano"] },
      { name: "OWASP Top 10 testing", level: "developing" },
      { name: "API security", level: "developing" },
      { name: "Burp Suite", level: "developing" },
      { name: "Secure code review", level: "developing" },
      { name: "Threat modelling", level: "developing" },
    ],
  },
  {
    id: "devsecops",
    title: "DevSecOps",
    description:
      "Pipelines I have built, and the security controls I am learning to put inside them.",
    skills: [
      { name: "CI/CD with GitHub Actions", level: "professional", usedAt: ["code-raccoon", "juduh", "grundfos"] },
      { name: "Azure DevOps", level: "professional", usedAt: ["grundfos"] },
      { name: "GitOps with ArgoCD", level: "professional", usedAt: ["grundfos"] },
      { name: "Automated quality gates", level: "professional", usedAt: ["code-raccoon", "juduh"] },
      { name: "SAST and DAST", level: "developing" },
      { name: "Software composition analysis", level: "developing" },
      { name: "Secrets scanning", level: "developing" },
      { name: "Container security", level: "developing" },
      { name: "Infrastructure as Code security", level: "developing" },
      { name: "CI/CD security", level: "developing" },
      { name: "Cloud and Kubernetes security", level: "developing" },
    ],
  },
];

export function getSkillGroup(id: string) {
  return skillGroups.find((group) => group.id === id);
}
