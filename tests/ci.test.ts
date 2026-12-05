import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guards for the GitHub Actions workflows. They read the YAML as text, so no
 * parser dependency is needed; each rule matches how the files are written.
 */
const dir = join(process.cwd(), ".github", "workflows");
const workflows = readdirSync(dir)
  .filter((file) => file.endsWith(".yml"))
  .map((file) => ({
    file,
    // Full-line comments explain the rules; only the configuration is checked.
    text: readFileSync(join(dir, file), "utf8").replace(/^\s*#.*\n/gm, ""),
  }));
const dependabot = readFileSync(join(process.cwd(), ".github", "dependabot.yml"), "utf8");

/** The body of each job: from its two-space key to the next one. */
function jobs(text: string) {
  const body = text.slice(text.indexOf("\njobs:\n") + 7);
  return body
    .split(/\n(?=  [a-z][\w-]*:\n)/)
    .map((chunk) => ({ name: chunk.trim().split(":")[0], text: chunk }));
}

describe("workflows", () => {
  it("exist for CI and CodeQL", () => {
    expect(workflows.map((w) => w.file).sort()).toEqual(["ci.yml", "codeql.yml"]);
  });

  it("pin every action to a full commit SHA with its version noted", () => {
    for (const { file, text } of workflows) {
      const uses = [...text.matchAll(/uses:\s*(\S+)(.*)/g)];
      expect(uses.length, file).toBeGreaterThan(0);
      for (const [, ref, rest] of uses) {
        expect(ref, `${file}: ${ref}`).toMatch(/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/);
        expect(rest, `${file}: ${ref} needs a # vX.Y.Z comment`).toMatch(/# v\d+\.\d+\.\d+/);
      }
    }
  });

  it("pin the same SHA wherever one action is used", () => {
    const seen = new Map<string, string>();
    for (const { text } of workflows) {
      for (const [, action, sha] of text.matchAll(/uses:\s*([\w.-]+\/[\w.-]+)[\w/-]*@([0-9a-f]{40})/g)) {
        expect(seen.get(action) ?? sha, action).toBe(sha);
        seen.set(action, sha);
      }
    }
  });

  it("grant no permissions by default, and declare them on every job", () => {
    for (const { file, text } of workflows) {
      expect(text, file).toMatch(/^permissions: \{\}$/m);
      expect(text, file).not.toMatch(/write-all|read-all/);
      for (const job of jobs(text)) {
        expect(job.text, `${file}: ${job.name}`).toMatch(/\n {4}permissions:\n/);
      }
    }
  });

  it("allow only CodeQL to write, and only security events", () => {
    for (const { file, text } of workflows) {
      const writes = [...text.matchAll(/^\s+([\w-]+): write$/gm)].map((m) => m[1]);
      expect(writes, file).toEqual(file === "codeql.yml" ? ["security-events"] : []);
    }
  });

  it("never run untrusted code with secrets or a write token", () => {
    for (const { file, text } of workflows) {
      expect(text, file).not.toMatch(/pull_request_target|workflow_run/);
      expect(text, file).not.toMatch(/secrets\./);
      expect(text, file).not.toMatch(/id-token:/);
    }
  });

  it("keep event data out of shell scripts", () => {
    for (const { file, text } of workflows) {
      for (const [, script] of text.matchAll(/run:\s*(.+)/g)) {
        expect(script, file).not.toMatch(/\$\{\{/);
      }
    }
  });

  it("check out without persisting the token", () => {
    for (const { file, text } of workflows) {
      const checkouts = text.match(/uses: actions\/checkout@/g) ?? [];
      const disabled = text.match(/persist-credentials: false/g) ?? [];
      expect(disabled.length, file).toBe(checkouts.length);
    }
  });

  it("set a timeout on every job", () => {
    for (const { file, text } of workflows) {
      for (const job of jobs(text)) {
        expect(job.text, `${file}: ${job.name}`).toMatch(/timeout-minutes: \d+/);
      }
    }
  });

  it("do not deploy", () => {
    for (const { file, text } of workflows) {
      expect(text.toLowerCase(), file).not.toMatch(/netlify deploy|environment:|deploy-pages/);
    }
  });
});

describe("CI gates", () => {
  const ci = workflows.find((w) => w.file === "ci.yml")?.text ?? "";

  it("installs only from the lockfile", () => {
    expect(ci).toContain("pnpm install --frozen-lockfile");
    expect(ci).not.toMatch(/pnpm install(?! --frozen-lockfile)/);
  });

  it("runs typecheck, lint, tests and the build", () => {
    for (const step of ["pnpm typecheck", "pnpm lint", "pnpm test", "pnpm build"]) {
      expect(ci, step).toContain(`run: ${step}`);
    }
  });

  it("audits production dependencies and reviews dependency changes", () => {
    expect(ci).toContain("pnpm audit --prod --audit-level high");
    expect(ci).toContain("actions/dependency-review-action@");
    expect(ci).toContain("fail-on-severity: high");
  });

  it("pins the pnpm version used locally", () => {
    expect(ci).toMatch(/PNPM_VERSION: "\d+\.\d+\.\d+"/);
  });
});

describe("dependabot", () => {
  it("updates GitHub Actions and npm packages", () => {
    expect(dependabot).toContain("package-ecosystem: github-actions");
    expect(dependabot).toContain("package-ecosystem: npm");
  });
});
