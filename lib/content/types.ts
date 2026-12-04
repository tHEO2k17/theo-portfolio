/**
 * Content model for the site.
 *
 * Honesty rules baked into the types:
 * - Every role and project declares what kind of engagement it was.
 * - Facts that are not on record are left out (`null` or absent), never
 *   guessed, and pages omit them. Open questions live in CONTENT-REVIEW.md,
 *   not in the content or the rendered site.
 */

export type EngagementType =
  | "employment"
  | "consulting"
  | "contract"
  | "freelance"
  | "apprenticeship";

export const engagementLabels: Record<EngagementType, string> = {
  employment: "Employment",
  consulting: "Consulting",
  contract: "Contract",
  freelance: "Freelance contract",
  apprenticeship: "Apprenticeship",
};

export type ExperienceStory = {
  context: string;
  problem: string;
  responsibilities: string[];
  achievements: string[];
  results: string;
  lesson: string;
};

export interface ExperienceEntry {
  id: string;
  company: string;
  title: string;
  engagement: EngagementType;
  /** ISO-ish month strings used for sorting and display, e.g. "2025-07". */
  start: string | null;
  /** null = present. */
  end: string | null;
  dates: string;
  location: string;
  summary: string;
  technologies: string[];
  story: ExperienceStory | null;
  organizationNote?: string;
  /** Earlier positions at the same company, newest first. */
  earlierRoles?: { title: string; dates: string | null }[];
}

export type ProjectKind =
  | "professional"
  | "client"
  | "consulting"
  | "contract"
  | "internal"
  | "personal"
  | "experiment";

export const projectKindLabels: Record<ProjectKind, string> = {
  professional: "Professional work",
  client: "Client project",
  consulting: "Consulting",
  contract: "Contract",
  internal: "Internal product",
  personal: "Personal project",
  experiment: "Experiment",
};

export type ProjectStatus =
  | "live"
  | "in-progress"
  | "proof-of-concept"
  | "delivered";

export const projectStatusLabels: Record<ProjectStatus, string> = {
  live: "Live",
  "in-progress": "In progress",
  "proof-of-concept": "Proposal and proof of concept",
  delivered: "Delivered",
};

/** A titled list of confirmed facts about a project, e.g. "The platform". */
export type ProjectDetail = {
  title: string;
  items: string[];
};

export type CaseStudy = {
  problem: string;
  contribution: string[];
  architecture?: string;
  decisions?: string[];
  challenges?: string[];
  outcomes: string;
  /** Article slugs on the practices behind this work. Tests check each resolves. */
  writing?: string[];
};

export interface Project {
  slug: string;
  title: string;
  kind: ProjectKind;
  /** Omitted when the status is not on record. */
  status?: ProjectStatus;
  /** Role on the project, when known. */
  role: string | null;
  /** Organisation the work was done for or through, when known. */
  organisation?: string;
  /** Related experience entry id, when the project sits inside a role. */
  experienceId?: string;
  domain: string[];
  /** One line. Every listed project has one: no empty cards. */
  summary: string;
  overview: string | null;
  technologies: string[];
  /** Public URL, only when the product is publicly reachable. */
  url?: string;
  /** An official third-party page that gives context, e.g. the hardware a product runs on. */
  reference?: { label: string; href: string };
  /** Confirmed detail for projects without a full case study. */
  details?: ProjectDetail[];
  /** One short sentence that keeps scope honest, e.g. proposal versus proof of concept. */
  scopeNote?: string;
  featured: boolean;
  /** Present only where enough confirmed detail exists for a full page. */
  caseStudy?: CaseStudy;
}

/**
 * `professional`: used in paid work. `developing`: an active learning area.
 * `personal`: used only in personal projects or independent learning, never
 * presented as professional or production experience.
 */
export type SkillLevel = "professional" | "developing" | "personal";

export type Skill = {
  name: string;
  level: SkillLevel;
  /** Experience ids where this was used professionally. */
  usedAt?: string[];
  /**
   * Professional project slugs (client or employer work) that list this
   * technology. Personal projects never count as professional evidence.
   */
  usedOn?: string[];
};

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: Skill[];
}

export type SecurityCategoryId =
  | "learning"
  | "web"
  | "api"
  | "secure-coding"
  | "labs"
  | "devsecops"
  | "cloud";

export type SecurityEntryKind =
  | "learning"
  | "lab"
  | "assessment"
  | "secure-coding"
  | "automation"
  | "research";

export const securityEntryKindLabels: Record<SecurityEntryKind, string> = {
  learning: "Learning progress",
  lab: "Practical lab",
  assessment: "Security assessment",
  "secure-coding": "Secure coding project",
  automation: "DevSecOps automation",
  research: "Technical research",
};

export interface SecurityCategory {
  id: SecurityCategoryId;
  title: string;
  description: string;
  topics: string[];
}

/**
 * A published piece of security work. Labs and learning are never client work:
 * `context` makes that explicit on every entry.
 */
export interface SecurityEntry {
  slug: string;
  title: string;
  kind: SecurityEntryKind;
  category: SecurityCategoryId;
  context: "lab" | "personal" | "professional";
  date: string;
  summary: string;
  tools: string[];
  url?: string;
  /** Drafts are never rendered. They wait in content/drafts/ until written up. */
  draft?: boolean;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  /** Year completed. Omitted for study that did not finish. */
  year?: string;
  /** Shown under the institution, e.g. progress on a degree not completed. */
  note?: string;
}

export interface RecognitionEntry {
  title: string;
  detail: string;
}

export interface ContactChannel {
  type: "email" | "linkedin" | "github";
  label: string;
  value: string;
  href: string;
}
