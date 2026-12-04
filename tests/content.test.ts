import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { articles } from "@/content/articles";
import {
  contactChannels,
  experiences,
  getExperienceById,
  getProjectBySlug,
  getRecordLink,
  outcomes,
  profile,
  projects,
  publishedSecurityEntries,
  securityCategories,
  securityEntries,
  securityInPractice,
  services,
  skillGroups,
} from "@/lib/content";

function duplicates(values: string[]) {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

describe("experience", () => {
  it("has unique ids", () => {
    expect(duplicates(experiences.map((e) => e.id))).toEqual([]);
  });

  it("declares an engagement type on every role", () => {
    for (const entry of experiences) {
      expect([
        "employment",
        "consulting",
        "contract",
        "freelance",
        "apprenticeship",
      ]).toContain(entry.engagement);
    }
  });

  it("keeps the confirmed engagement types", () => {
    expect(getExperienceById("grundfos")?.engagement).toBe("consulting");
    expect(getExperienceById("juduh")?.engagement).toBe("contract");
    expect(getExperienceById("tech11")?.engagement).toBe("freelance");
    expect(getExperienceById("eicons")?.engagement).toBe("apprenticeship");
    expect(getExperienceById("eicons")?.title).toBe(
      "Systems Administrator and Developer",
    );
  });

  it("keeps the confirmed Code Raccoon dates", () => {
    const entry = getExperienceById("code-raccoon");
    expect(entry?.title).toBe("Head of Technical Delivery");
    expect([entry?.start, entry?.end]).toEqual(["2025-06", "2026-08"]);
    expect(entry?.earlierRoles).toEqual([
      { title: "Software Engineer", dates: "Jan 2025 – Jun 2025" },
    ]);
  });

  it("keeps the intentional Juduh, tech11 and Grundfos overlap", () => {
    expect(getExperienceById("juduh")?.dates).toBe("Dec 2023 – Dec 2024");
    expect(getExperienceById("tech11")?.dates).toBe("Aug 2023 – Feb 2024");
    expect(getExperienceById("grundfos")?.dates).toBe("Feb 2024 – Dec 2024");
  });

  it("attaches each recorded metric only to its own organisation", () => {
    const metrics: Record<string, string> = {
      "35%": "nsano",
      "50%": "8d-digital",
      "40%": "grundfos",
      "60%": "juduh",
    };
    for (const [metric, owner] of Object.entries(metrics)) {
      for (const entry of experiences) {
        const text = JSON.stringify(entry);
        if (entry.id === owner) expect(text, `${metric} in ${owner}`).toContain(metric);
        else expect(text, `${metric} leaked into ${entry.id}`).not.toContain(metric);
      }
    }
  });

  it("lists roles newest first", () => {
    const starts = experiences
      .map((e) => e.start)
      .filter((start): start is string => start !== null);
    expect([...starts].sort().reverse()).toEqual(starts);
  });

  it("gives every role a title, organisation, period and engagement", () => {
    for (const entry of experiences) {
      expect(entry.title, entry.id).not.toBe("");
      expect(entry.company, entry.id).not.toBe("");
      expect(entry.start, entry.id).not.toBeNull();
      expect(entry.dates, entry.id).toMatch(/\d{4}/);
    }
  });

  it("states the Code Raccoon team size without claiming the planned growth", () => {
    const text = JSON.stringify(getExperienceById("code-raccoon"));
    expect(text).toContain("team of 11");
    expect(text).not.toMatch(/team of 40|grew (the team )?to 40|scaled (the team )?to 40/i);
  });

  it("does not tie Python to Juduh without a record", () => {
    expect(getExperienceById("juduh")?.technologies).not.toContain("Python");
    expect(getProjectBySlug("mirrored-defense")?.technologies).not.toContain("Python");
  });
});

describe("projects", () => {
  it("has unique, URL-safe slugs", () => {
    expect(duplicates(projects.map((p) => p.slug))).toEqual([]);
    for (const project of projects) {
      expect(project.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("links only to existing experience entries", () => {
    for (const project of projects.filter((p) => p.experienceId)) {
      expect(getExperienceById(project.experienceId!)).toBeDefined();
    }
  });

  it("gives every project a real summary, so no card is empty", () => {
    for (const project of projects) {
      expect(project.summary.trim().length, project.slug).toBeGreaterThan(20);
    }
  });

  it("keeps client and audit confidentiality in the content", () => {
    const text = JSON.stringify({ experiences, projects, securityEntries }).toLowerCase();
    for (const term of ["audit", "vulnerab"]) {
      expect(text, term).not.toContain(term);
    }
    // The NOC client's name and the private audit's topics are checked by
    // SHA-256 of each word and word pair, so this public test names none of them.
    const confidential = [
      "8fced00b6ce281456d69daef5f2b33eaf1a4a29b5923ebe5f1f2c54f5886c7a3",
      "f9f5cf73e6038b91418b0f090fdaf9df1e9a40dc00799e42f837cc533864aeac",
      "b5a778b45592a327e29e6170d45b06221656d7f319b446fb23c61df4541041a2",
    ];
    const words = text.match(/[a-z]+/g) ?? [];
    const phrases = [...words, ...words.slice(1).map((word, i) => `${words[i]} ${word}`)];
    const hashes = new Set(
      phrases.map((phrase) => createHash("sha256").update(phrase).digest("hex")),
    );
    for (const hash of confidential) expect(hashes.has(hash)).toBe(false);
  });

  it("only builds case studies with a problem, contribution and outcomes", () => {
    for (const project of projects.filter((p) => p.caseStudy)) {
      expect(project.caseStudy!.problem.length).toBeGreaterThan(0);
      expect(project.caseStudy!.contribution.length).toBeGreaterThan(0);
      expect(project.caseStudy!.outcomes.length).toBeGreaterThan(0);
    }
  });

  it("uses https for public product and reference links", () => {
    for (const project of projects.filter((p) => p.url)) {
      expect(project.url).toMatch(/^https:\/\//);
    }
    for (const project of projects.filter((p) => p.reference)) {
      expect(project.reference!.href).toMatch(/^https:\/\//);
    }
  });

  it("never presents personal projects or proposals as launched", () => {
    for (const project of projects) {
      if (project.kind === "personal" || project.status === "proof-of-concept") {
        expect(project.status, project.slug).not.toBe("live");
        expect(project.url, project.slug).toBeUndefined();
      }
    }
  });

  it("keeps the official Grundfos reference on the case study", () => {
    expect(getProjectBySlug("grundfos-flow")?.reference?.href).toBe(
      "https://product-selection.grundfos.com/gh/products/grundfos-flowmeter",
    );
  });

  it("includes every project the owner listed", () => {
    const titles = projects.map((p) => p.title);
    for (const name of [
      "Borga Money",
      "MoveGH",
      "Stride",
      "Banbo",
      "Pamo",
      "Tekora AI",
      "Grundfos Flow",
      "Mirrored Defense",
      "Ambylon",
      "Ambylon Craft",
      "NOC Power Monitoring and Ticketing",
      "Echo",
      "Bɔdo",
    ]) {
      expect(titles).toContain(name);
    }
  });
});

describe("skills", () => {
  it("references only existing roles", () => {
    for (const skill of skillGroups.flatMap((g) => g.skills)) {
      for (const id of skill.usedAt ?? []) {
        expect(getExperienceById(id), `${skill.name} -> ${id}`).toBeDefined();
      }
    }
  });

  it("never attributes a developing skill to an employer or project", () => {
    for (const skill of skillGroups.flatMap((g) => g.skills)) {
      if (skill.level === "developing") {
        expect(skill.usedAt ?? [], skill.name).toEqual([]);
        expect(skill.usedOn ?? [], skill.name).toEqual([]);
      }
    }
  });

  it("keeps personal skills apart from professional evidence", () => {
    const personal = skillGroups.flatMap((g) => g.skills).filter((s) => s.level === "personal");
    expect(personal.map((s) => s.name)).toContain("AWS");
    for (const skill of personal) {
      expect(skill.usedAt ?? [], skill.name).toEqual([]);
      expect(skill.usedOn ?? [], skill.name).toEqual([]);
    }
    // AWS was personal: it must not appear in roles, services or project stacks.
    const professional = JSON.stringify({ experiences, services, projects: projects.filter((p) => p.kind !== "personal" && p.kind !== "experiment") });
    expect(professional).not.toMatch(/\bAWS\b|Amazon Web Services/);
  });

  it("uses only professional projects that list the skill as evidence", () => {
    for (const skill of skillGroups.flatMap((g) => g.skills)) {
      for (const slug of skill.usedOn ?? []) {
        const project = getProjectBySlug(slug);
        expect(project, `${skill.name} -> ${slug}`).toBeDefined();
        expect(["personal", "experiment"]).not.toContain(
          project!.kind,
        );
      }
    }
  });

  it("covers the seven required disciplines", () => {
    expect(skillGroups.map((g) => g.id)).toEqual([
      "frontend",
      "backend",
      "mobile",
      "cloud",
      "delivery",
      "appsec",
      "devsecops",
    ]);
  });
});

describe("security", () => {
  it("has the seven practice categories with unique ids", () => {
    expect(securityCategories).toHaveLength(7);
    expect(duplicates(securityCategories.map((c) => c.id))).toEqual([]);
  });

  it("ties professional security claims to real roles", () => {
    for (const item of securityInPractice) {
      expect(getExperienceById(item.experienceId)).toBeDefined();
    }
  });

  it("never counts a draft as published", () => {
    expect(publishedSecurityEntries.some((entry) => entry.draft)).toBe(false);
  });

  it("never claims a certification or a completed course", () => {
    const text = JSON.stringify(securityEntries).toLowerCase();
    expect(text).not.toMatch(/certified|completed the|certificate earned/);
  });

  it("keeps the rebuild write-up as personal practice, not professional work", () => {
    const entry = securityEntries.find((e) => e.slug === "portfolio-hardening");
    expect(entry?.context).toBe("personal");
  });

  it("labels every entry with its context and a known category", () => {
    const categoryIds = securityCategories.map((c) => c.id);
    for (const entry of securityEntries) {
      expect(["lab", "personal", "professional"]).toContain(entry.context);
      expect(categoryIds).toContain(entry.category);
    }
  });
});

describe("contact details", () => {
  it("publishes only email, LinkedIn and GitHub", () => {
    expect(contactChannels.map((c) => c.type).sort()).toEqual([
      "email",
      "github",
      "linkedin",
    ]);
  });

  it("contains no phone numbers anywhere in the content", () => {
    const serialised = JSON.stringify({ experiences, projects, contactChannels });
    expect(serialised).not.toMatch(/\+?233[\s\d]{6,}/);
    expect(serialised).not.toMatch(/wa\.me|tel:/);
  });
});

describe("article references", () => {
  const links = articles.flatMap((article) =>
    (article.readMore ?? []).map((link) => ({ slug: article.slug, ...link })),
  );

  it("uses absolute https links with a label", () => {
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.url, link.slug).toMatch(/^https:\/\/[^/]+\.[a-z]{2,}/);
      expect(link.label.trim().length, link.url).toBeGreaterThan(3);
    }
  });

  it("does not link to pages found missing in a production crawl", () => {
    // 404 on 4 Dec 2026. Add any external page that is found removed.
    const removed = ["https://martinfowler.com/articles/evolutionary-architecture/"];
    for (const link of links) expect(removed, link.slug).not.toContain(link.url);
  });
});

describe("home outcomes", () => {
  /** The record a figure must already appear in: the role and the project. */
  function recordText(outcome: (typeof outcomes)[number]) {
    return JSON.stringify([
      outcome.experienceId ? getExperienceById(outcome.experienceId) : null,
      outcome.projectSlug ? getProjectBySlug(outcome.projectSlug) : null,
    ]);
  }

  it("shows only the five verified outcomes", () => {
    expect(outcomes.map((outcome) => outcome.organisation)).toEqual([
      "Grundfos",
      "Juduh",
      "Nsano Ghana",
      "Code Raccoon",
      "Borga Money",
    ]);
  });

  it("takes every figure from the record it links to", () => {
    for (const outcome of outcomes) {
      const figures = outcome.result.match(/\d[\d,]*%?/g) ?? [];
      expect(figures.length, outcome.result).toBeGreaterThan(0);
      for (const figure of figures) {
        expect(recordText(outcome), `${figure} for ${outcome.organisation}`).toContain(figure);
      }
    }
  });

  it("links every outcome to a role or project that exists", () => {
    for (const outcome of outcomes) {
      expect(getRecordLink(outcome), outcome.organisation).not.toBeNull();
    }
  });
});

describe("related writing", () => {
  const slugs = new Set(articles.map((article) => article.slug));

  it("links case studies only to published articles", () => {
    for (const project of projects) {
      for (const slug of project.caseStudy?.writing ?? []) {
        expect(slugs.has(slug), `${project.slug}: ${slug}`).toBe(true);
      }
    }
  });

  it("links services only to published articles", () => {
    for (const service of services) {
      for (const slug of service.writing ?? []) {
        expect(slugs.has(slug), `${service.id}: ${slug}`).toBe(true);
      }
      const list = service.writing ?? [];
      expect(duplicates([...list]), service.id).toEqual([]);
    }
  });

  it("gives every case study and service some related writing", () => {
    for (const project of projects.filter((entry) => entry.caseStudy)) {
      expect(project.caseStudy?.writing?.length, project.slug).toBeGreaterThan(0);
    }
    for (const service of services) {
      expect(service.writing?.length, service.id).toBeGreaterThan(0);
    }
  });
});

describe("availability", () => {
  it("frames security roles as building on engineering, not as established expertise", () => {
    const text = `${profile.availability} ${profile.openTo} ${profile.intro}`;
    expect(text).toMatch(/engineering background|Engineering-led/);
    expect(text.toLowerCase()).not.toMatch(/penetration test|security architect|certified|audit/);
  });

  it("keeps consulting and contract work open", () => {
    expect(profile.availability).toMatch(/consulting and contract/);
    expect(profile.openTo).toMatch(/Consulting and contract/);
  });
});

describe("portfolio hardening entry", () => {
  it("no longer says the live headers are unchecked", () => {
    const entry = securityEntries.find((item) => item.slug === "portfolio-hardening");
    expect(entry?.summary).not.toMatch(/still to be checked/);
  });

  it("describes the CI pipeline that exists, not one still to come", () => {
    const entry = securityEntries.find((item) => item.slug === "portfolio-hardening");
    expect(entry?.summary).not.toMatch(/no CI pipeline/i);
    expect(entry?.summary).toMatch(/GitHub Actions/);
  });
});
