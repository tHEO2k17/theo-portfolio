import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import {
  education,
  engagementSteps,
  getExperienceById,
  getProjectBySlug,
  profile,
  services,
  servicesIntro,
} from "@/lib/content";
import { CASE_STUDIES_LAST_MODIFIED, STATIC_ROUTES } from "@/lib/routes";
import { HOME_DESCRIPTION, HOME_TITLE, MAX_DESCRIPTION_LENGTH, OG_IMAGE_ALT } from "@/lib/seo";
import {
  PERSON_DESCRIPTION,
  PERSON_ID,
  PERSON_JOB_TITLE,
  SITE_URL,
  WEBSITE_DESCRIPTION,
} from "@/lib/site";
import {
  getArticleStructuredData,
  getPersonSchema,
  getProfilePageStructuredData,
  getServicesStructuredData,
} from "@/lib/structured-data";

type Node = Record<string, unknown>;

const root = join(__dirname, "..");
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function pageFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pageFiles(path);
    return name === "page.tsx" ? [path] : [];
  });
}

/** `const description = "..."` from each page, the text search engines show. */
function pageDescriptions() {
  return pageFiles(join(root, "app")).flatMap((file) => {
    const match = readFileSync(file, "utf8").match(
      /const description =\s*"([^"]+)";/,
    );
    return match ? [{ file, description: match[1] }] : [];
  });
}

describe("metadata", () => {
  it("keeps every page description within the length Google shows", () => {
    const all = [...pageDescriptions(), { file: "home", description: HOME_DESCRIPTION }];
    expect(all.length).toBeGreaterThan(6);
    for (const { file, description } of all) {
      expect(description.length, file).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
      expect(description.length, file).toBeGreaterThan(70);
    }
  });

  it("gives every page a different description", () => {
    const all = pageDescriptions().map((entry) => entry.description);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("sitemap", () => {
  const entries = sitemap();

  it("lists each canonical URL once, on the canonical host", () => {
    const urls = entries.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      expect(url.startsWith(SITE_URL), url).toBe(true);
      expect(url.endsWith("/"), url).toBe(false);
      expect(url).not.toContain("__forms");
    }
    expect(urls).toContain(`${SITE_URL}/services`);
  });

  it("uses content dates, never the build time", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const entry of entries) {
      expect(typeof entry.lastModified, entry.url).toBe("string");
      expect(entry.lastModified as string, entry.url).toMatch(ISO_DATE);
      expect((entry.lastModified as string) <= today, entry.url).toBe(true);
    }
    expect(CASE_STUDIES_LAST_MODIFIED).toMatch(ISO_DATE);
    for (const route of STATIC_ROUTES) expect(route.lastModified).toMatch(ISO_DATE);
  });
});

describe("structured data", () => {
  // Never invent these. Add one only when the page shows it and it is true.
  const forbidden = [
    "aggregateRating",
    "review",
    "award",
    "hasCredential",
    "alumniOf",
    "worksFor",
    "telephone",
    "streetAddress",
  ];

  it("keeps the Person to facts on the site", () => {
    const person = JSON.stringify(getPersonSchema());
    for (const key of forbidden) expect(person, key).not.toContain(`"${key}"`);
    expect(getPersonSchema()["@id"]).toBe(PERSON_ID);
  });

  it("marks About as the profile page of the Person", () => {
    const [page] = (getProfilePageStructuredData as (input: object) => Node[])({
      description: "d",
      path: "/about",
      dateModified: "2026-12-04",
    });
    expect(page["@type"]).toBe("ProfilePage");
    const entity = page.mainEntity as Node;
    expect(entity["@id"]).toBe(PERSON_ID);
    expect(entity.name).toBeTruthy();
  });

  it("links article authors and service providers to the one Person", () => {
    const [article] = (getArticleStructuredData as (input: object) => Node[])({
      title: "t",
      description: "d",
      slug: "s",
      author: "Theophilus Paintsil",
      authorRole: "Software Engineer",
      publishedAt: "2026-01-01",
      tags: [],
      wordCount: 1,
    });
    expect((article.author as Node)["@id"]).toBe(PERSON_ID);

    const data = JSON.stringify(
      getServicesStructuredData({ title: "Services", description: "d", path: "/services", services }),
    );
    expect(data).toContain(`"provider":{"@type":"Person","@id":"${PERSON_ID}"`);
    for (const key of forbidden) expect(data, key).not.toContain(`"${key}"`);
    expect(data).not.toContain("ProfessionalService");
  });
});

describe("services", () => {
  it("backs every service with evidence that resolves to a real record", () => {
    for (const service of services) {
      expect(service.evidence.length, service.id).toBeGreaterThan(0);
      for (const evidence of service.evidence) {
        if (evidence.projectSlug) {
          const project = getProjectBySlug(evidence.projectSlug);
          expect(project, evidence.projectSlug).toBeDefined();
          // Personal projects are not professional evidence.
          expect(["personal", "experiment"]).not.toContain(project?.kind);
        } else {
          expect(getExperienceById(evidence.experienceId ?? ""), evidence.text).toBeDefined();
        }
      }
    }
  });

  it("does not cite work whose ownership is not on record", () => {
    for (const service of services) {
      for (const evidence of service.evidence) {
        expect(["echo", "noc-power-monitoring"]).not.toContain(evidence.projectSlug);
      }
    }
  });

  it("presents security as emerging, and says what is not offered", () => {
    const security = services.filter((service) => service.status === "emerging");
    expect(security.length).toBeGreaterThan(0);
    for (const service of security) {
      expect(service.exclusions).toMatch(/penetration testing/);
      expect(service.exclusions).toMatch(/audits/);
    }
    const established = JSON.stringify(
      services.filter((service) => service.status === "established"),
    ).toLowerCase();
    for (const claim of ["penetration", "pentest", "audit", "certified", "compliance"]) {
      expect(established, claim).not.toContain(claim);
    }
  });

  it("keeps confidential names out of the services content", () => {
    const confidential = [
      "8fced00b6ce281456d69daef5f2b33eaf1a4a29b5923ebe5f1f2c54f5886c7a3",
      "f9f5cf73e6038b91418b0f090fdaf9df1e9a40dc00799e42f837cc533864aeac",
      "b5a778b45592a327e29e6170d45b06221656d7f319b446fb23c61df4541041a2",
    ];
    const words = JSON.stringify(services).toLowerCase().match(/[a-z]+/g) ?? [];
    const phrases = [...words, ...words.slice(1).map((word, i) => `${words[i]} ${word}`)];
    const hashes = new Set(phrases.map((phrase) => createHash("sha256").update(phrase).digest("hex")));
    for (const hash of confidential) expect(hashes.has(hash)).toBe(false);
  });

  it("attaches each metric to the engagement it came from", () => {
    const owners: Record<string, string> = {
      "35%": "nsano",
      "50%": "8d-digital",
      "40%": "grundfos",
      "60%": "juduh",
    };
    for (const service of services) {
      for (const evidence of service.evidence) {
        for (const metric of evidence.text.match(/\d+%/g) ?? []) {
          expect(owners[metric], `${metric} in "${evidence.text}"`).toBeDefined();
          expect(evidence.experienceId, evidence.text).toBe(owners[metric]);
        }
      }
    }
  });

  it("promises no availability or cadence that is not on record", () => {
    const text = JSON.stringify({ servicesIntro, engagementSteps }).toLowerCase();
    for (const phrase of ["part-time", "full-time", "every week", "weekly", "fixed-scope"]) {
      expect(text, phrase).not.toContain(phrase);
    }
  });

  it("cites no project scope, title or stack that is not on record", () => {
    const text = JSON.stringify(services);
    expect(text).not.toContain('"projectSlug":"stride"');
    expect(text).not.toContain("Next.js");
    expect(text.toLowerCase()).not.toContain("lead mobile developer");
    for (const service of services) {
      for (const evidence of service.evidence) {
        if (evidence.projectSlug === "borga-money") {
          expect(evidence.text, "Borga feature attribution").not.toMatch(/\bFX\b|KYC|wallet/);
        }
      }
    }
  });

  it("has unique anchor ids", () => {
    const ids = services.map((service) => service.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("education", () => {
  it("never shows a year for study that did not finish", () => {
    for (const entry of education) {
      if (/not completed/i.test(entry.degree)) {
        expect(entry.year, entry.degree).toBeUndefined();
        expect(entry.note, entry.degree).toMatch(/106 of 140 credits/);
      }
    }
  });
});

describe("positioning", () => {
  const roles = [
    "Senior Software Engineer",
    "Technical Delivery",
    "Application Security",
    "DevSecOps",
  ];

  it("shows the four roles in order on the home strip", () => {
    expect([...profile.roles]).toEqual(roles);
  });

  it("uses the same roles in the home title, job title and share image text", () => {
    expect(HOME_TITLE.startsWith("Theophilus Paintsil | ")).toBe(true);
    expect(PERSON_JOB_TITLE).toBe(roles.join(" | "));
    for (const role of roles) {
      expect(HOME_TITLE, role).toContain(role);
      expect(OG_IMAGE_ALT, role).toContain(role);
    }
  });

  it("describes AppSec and DevSecOps as developing, on an engineering base", () => {
    for (const text of [HOME_DESCRIPTION, PERSON_DESCRIPTION, WEBSITE_DESCRIPTION, profile.intro]) {
      expect(text, text).toMatch(/developing/);
      expect(text, text).toMatch(/software engineer|engineering/i);
    }
  });

  it("claims no security credential or service that is not on record", () => {
    const text = [HOME_TITLE, HOME_DESCRIPTION, PERSON_DESCRIPTION, WEBSITE_DESCRIPTION, profile.intro]
      .join(" ")
      .toLowerCase();
    for (const phrase of ["penetration test", "pentest", "certified", "security architect", "security expert", "audit"]) {
      expect(text, phrase).not.toContain(phrase);
    }
  });
});
