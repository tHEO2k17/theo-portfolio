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
import {
  getPageMetadata,
  HOME_DESCRIPTION,
  HOME_TITLE,
  MAX_DESCRIPTION_LENGTH,
  OG_IMAGE_ALT,
} from "@/lib/seo";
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
  getWebSiteSchema,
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
  const title = "Senior Software Engineer";
  const specialisations = ["Technical Delivery", "Application Security", "DevSecOps"];

  it("leads with the name, then the title, then the specialisations", () => {
    expect(profile.name).toBe("Theophilus Paintsil");
    expect(profile.displayName).toBe(profile.name.toUpperCase());
    expect(profile.title).toBe(title);
    expect([...profile.specialisations]).toEqual(specialisations);
  });

  it("keeps the home title short enough to show whole in search results", () => {
    expect(HOME_TITLE).toBe(`Theophilus Paintsil | ${title}`);
    expect(HOME_TITLE.length).toBeLessThanOrEqual(60);
  });

  it("gives one job title, and names the specialisations in the share image text", () => {
    expect(PERSON_JOB_TITLE).toBe(title);
    expect(OG_IMAGE_ALT.startsWith(`Theophilus Paintsil, ${title}`)).toBe(true);
    for (const item of specialisations) expect(OG_IMAGE_ALT, item).toContain(item);
  });

  it("uses the definitive professional description for the Person", () => {
    expect(PERSON_DESCRIPTION).toBe(
      "Software engineer with 8+ years of experience building web, mobile and cloud systems, developing deeper expertise in application security and secure software delivery.",
    );
  });

  it("describes AppSec and DevSecOps as developing, on an engineering base", () => {
    for (const text of [HOME_DESCRIPTION, PERSON_DESCRIPTION, WEBSITE_DESCRIPTION, profile.intro]) {
      expect(text, text).toMatch(/developing/);
      expect(text, text).toMatch(/software engineer|engineering/i);
    }
  });

  it("claims no security credential, service or years of security work that are not on record", () => {
    const text = [HOME_TITLE, HOME_DESCRIPTION, PERSON_DESCRIPTION, WEBSITE_DESCRIPTION, OG_IMAGE_ALT, profile.intro]
      .join(" ")
      .toLowerCase();
    for (const phrase of ["penetration test", "pentest", "certified", "security architect", "security expert", "audit"]) {
      expect(text, phrase).not.toContain(phrase);
    }
    expect(text).not.toMatch(/years?\b[^.]{0,30}\b(security|cybersecurity|appsec|devsecops)\b[^.]{0,10}experience/);
    expect(text).not.toMatch(/\d+\+? years? (of |in )?(cyber|application |app)?sec/);
  });
});

describe("identity in structured data", () => {
  const home = `${SITE_URL}/`;

  it("names the Person and the WebSite the same way, at the home URL", () => {
    const person = getPersonSchema();
    expect(person.name).toBe("Theophilus Paintsil");
    expect(person.url).toBe(home);
    expect(person.jobTitle).toBe(PERSON_JOB_TITLE);
    const site = getWebSiteSchema();
    expect(site.name).toBe("Theophilus Paintsil");
    expect(site.url).toBe(home);
  });

  it("gives every Person node on an article page the same name and URL, and one job title", () => {
    const graph = (getArticleStructuredData as (input: object) => Node[])({
      title: "t",
      description: "d",
      slug: "s",
      publishedAt: "2026-01-01",
      tags: [],
      wordCount: 1,
    });
    const people: Node[] = [];
    const walk = (value: unknown) => {
      if (Array.isArray(value)) return value.forEach(walk);
      if (value && typeof value === "object") {
        const node = value as Node;
        if (node["@id"] === PERSON_ID) people.push(node);
        Object.values(node).forEach(walk);
      }
    };
    walk(graph);
    expect(people.length).toBeGreaterThan(1);
    for (const person of people) {
      expect(person.name).toBe("Theophilus Paintsil");
      expect(person.url).toBe(home);
    }
    const titles = new Set(people.map((person) => person.jobTitle).filter(Boolean));
    expect([...titles]).toEqual([PERSON_JOB_TITLE]);
  });

  it("gives Twitter/X cards the same image alt text as Open Graph", () => {
    const meta = getPageMetadata({ title: "About", description: "d", path: "/about" });
    const images = meta.twitter?.images;
    const list = (Array.isArray(images) ? images : [images]) as { alt?: string }[];
    expect(list[0]?.alt).toBe(OG_IMAGE_ALT);
  });
});
