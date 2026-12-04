import type {
  ContactChannel,
  EducationEntry,
  RecognitionEntry,
} from "./types";

export const profile = {
  name: "Theophilus Paintsil",
  shortName: "Theo",
  roles: ["Software Engineer", "Application Security", "DevSecOps"],
  /** Display statement on the home page and the Open Graph card. */
  statement:
    "Building software. Securing systems. Improving how technology ships.",
  intro:
    "I build web, mobile and cloud software, understand the systems behind it, and focus on making software delivery more secure.",
  location: "Accra, Ghana",
  workingWith: "Teams in Ghana, Europe and the United States",
  availability:
    "Open to senior engineering, application security and DevSecOps opportunities, remote or hybrid, as well as consulting engagements.",
  /** The availability sentence condensed for at-a-glance rows. */
  openTo:
    "Senior engineering, application security and DevSecOps roles, remote or hybrid. Consulting.",
} as const;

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
