import type {
  ContactChannel,
  EducationEntry,
  RecognitionEntry,
} from "./types";

export const profile = {
  name: "Theophilus Paintsil",
  shortName: "Theo",
  /** Display form of the name: the site sets it in capitals. */
  displayName: "THEOPHILUS PAINTSIL",
  /** The professional title. It leads; the specialisations support it. */
  title: "Senior Software Engineer",
  specialisations: ["Technical Delivery", "Application Security", "DevSecOps"],
  /**
   * The professional description, used for the Person entity. AppSec and
   * DevSecOps are developing specialisations, not years of security work.
   */
  description:
    "Software engineer with 8+ years of experience building web, mobile and cloud systems, developing deeper expertise in application security and secure software delivery.",
  /** Display statement on the home page and the Open Graph card. */
  statement:
    "Building software. Securing systems. Improving how technology ships.",
  intro:
    "I build web, mobile and cloud software and lead the teams and pipelines that ship it. Application security and DevSecOps are my developing specialisations, built on that engineering background.",
  location: "Accra, Ghana",
  workingWith: "Teams in Ghana, Europe and the United States",
  availability:
    "Open to senior engineering and technical delivery roles, remote, hybrid or with international teams, and to consulting and contract engagements. In security, to application security and DevSecOps roles that build on an engineering background.",
  /** The availability sentence condensed for at-a-glance rows. */
  openTo:
    "Senior engineering and delivery roles: remote, hybrid or international. Consulting and contract work. Engineering-led AppSec and DevSecOps roles.",
} as const;

export type ProfileOutcome = {
  organisation: string;
  /** One verified result, in the words of the record it comes from. */
  result: string;
  /** The role the result belongs to (links to /experience#id). */
  experienceId?: string;
  /** The project it belongs to: its case study, or /work#slug. */
  projectSlug?: string;
};

/**
 * Verified outcomes shown under the home hero. Each figure is taken from the
 * role or project it links to, and tests check that it appears there. Do not
 * add a figure that is not already in the record.
 */
export const outcomes: ProfileOutcome[] = [
  {
    organisation: "Grundfos",
    result:
      "Cut release cycle time by about 40% with a CI/CD pipeline on Azure DevOps, Docker and Kubernetes.",
    experienceId: "grundfos",
    projectSlug: "grundfos-flow",
  },
  {
    organisation: "Juduh",
    result:
      "Reduced manual deployment effort by over 60% with automated GitHub Actions CI/CD.",
    experienceId: "juduh",
    projectSlug: "mirrored-defense",
  },
  {
    organisation: "Nsano Ghana",
    result:
      "Improved page load speed by 35% on progressive web apps built for low-bandwidth connections.",
    experienceId: "nsano",
  },
  {
    organisation: "Code Raccoon",
    result:
      "Led a team of 11 engineers as Head of Technical Delivery, across client work and internal products.",
    experienceId: "code-raccoon",
  },
  {
    organisation: "Borga Money",
    result:
      "Owned the production Flutter app end to end. It had more than 20,000 users before I left.",
    projectSlug: "borga-money",
  },
];

export const aboutStory = [
  "I started in 2016 installing PBX telephony, CCTV networks and servers for commercial clients in Accra, and building small web tools for them on the side. Learning the environment software runs in before writing the software has stayed with me since.",
  "From there I moved into product engineering: the ESLA oil distribution monitoring portal and HCM, ESS and payroll systems at Persol Systems, payments and merchant onboarding at 8D Digital, then three and a half years of fintech at Nsano, building web and mobile apps that had to work on slow networks and handle other people's money safely. The work widened from interfaces to the APIs, databases and banking integrations behind them.",
  "Then it went international. Web-component portals for tech11 in Germany, as a freelancer. A cybersecurity product for Juduh, where I led five engineers across Accra and Minnesota. Flutter apps, field devices and Kubernetes delivery pipelines for Grundfos in Denmark. Most recently I was at Code Raccoon, part of Dicebridge Training GmbH, where I joined as a software engineer and went on to head technical delivery: architecture, deployment, engineering standards and the team itself.",
] as const;

export const aboutDirection = [
  "Security kept showing up in that work: payment flows at Nsano, a threat detection product at Juduh, and the pipelines that decide what reaches production. Application security and DevSecOps are now my deliberate direction: secure software development, and security built into every stage of delivery, from design and code review to the pipeline and the cloud it deploys to.",
  "I am building that depth on top of my engineering experience, through structured learning, authorised labs and my own projects. I am not a security architect or a penetration tester, and I do not present myself as one. The Security page separates what I have done professionally from what I am still practising.",
] as const;

export const workingPrinciples = [
  {
    title: "Understand the business first",
    detail: "Learn what the business needs before deciding what to build.",
  },
  {
    title: "Design systems that hold up",
    detail: "Architecture should survive the second year, not just the demo.",
  },
  {
    title: "Own the outcome",
    detail: "Shipping is the job. Code that never reaches users is unfinished.",
  },
  {
    title: "Deliver on a steady cadence",
    detail: "Small, frequent, automated releases beat heroic launches.",
  },
  {
    title: "Build security in",
    detail: "Security, speed and maintainability are design inputs, not clean-up.",
  },
] as const;

export const currentFocus = [
  "Application security and DevSecOps",
  "Technical delivery leadership",
  "Cloud and Kubernetes platforms",
  "AI tooling for developers",
] as const;

export const education: EducationEntry[] = [
  {
    // Not awarded: 106 of 140 credits completed, final requirements outstanding.
    // Never present it as a completed degree.
    degree: "BSc Information Technology (not completed)",
    institution: "Ghana Technology University College",
    note: "106 of 140 credits completed. The final requirements are outstanding.",
  },
  {
    degree: "Professional Diploma in Systems Engineering",
    institution: "Intercom Programming & Marketing Co.",
    year: "2014",
  },
];

export const recognition: RecognitionEntry[] = [
  {
    title: "Ghana Head of State Award",
    detail: "Silver (2010), Bronze (2006)",
  },
  {
    title: "GTS Certificate of Excellence",
    detail: "Outstanding performance",
  },
];

export const contactChannels: ContactChannel[] = [
  {
    type: "email",
    label: "Email",
    value: "tpaintsil@live.com",
    href: "mailto:tpaintsil@live.com",
  },
  {
    type: "linkedin",
    label: "LinkedIn",
    value: "linkedin.com/in/theopaintsil",
    href: "https://linkedin.com/in/theopaintsil",
  },
  {
    type: "github",
    label: "GitHub",
    value: "github.com/tHEO2k17",
    href: "https://github.com/tHEO2k17",
  },
];

export const enquiryTypes = [
  "Full-time role",
  "Consulting or contract",
  "AppSec or DevSecOps opportunity",
  "Collaboration",
  "Something else",
] as const;
