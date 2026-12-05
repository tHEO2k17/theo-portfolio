import {
  AUTHOR,
  type ArticleSource,
  code,
  diagram,
  h,
  note,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const ciPipeline: ArticleSource = {
  slug: "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
  title: "A CI Pipeline That Catches Regressions Early",
  subtitle:
    "A slow, flaky pipeline teaches people to ignore red builds. Put the fastest useful check first, split stages by purpose, and treat flaky tests as bugs.",
  excerpt:
    "How to build a CI pipeline people trust: fast checks first, stages split by purpose, caching, cancelled stale runs, required checks and a flaky-test policy.",
  publishedAt: "2025-07-30",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Engineering Notes",
  noteType: "Engineering Notes",
  tags: ["CI/CD", "GitHub Actions", "Testing", "Automation", "DevOps"],
  related: [
    "securing-ci-cd-pipelines-and-the-software-supply-chain",
    "kubernetes-deployments-with-helm-and-argo-cd",
    "why-technical-leadership-is-more-than-just-writing-code",
  ],
  readMore: [
    ref("Martin Fowler: Continuous Integration", "https://martinfowler.com/articles/continuousIntegration.html"),
    ref("GitHub Docs: Dependency caching", "https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching"),
    ref("GitHub Docs: Control workflow concurrency", "https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency"),
    ref("GitHub Docs: Secure use reference", "https://docs.github.com/en/actions/reference/security/secure-use"),
    ref("Google Testing Blog: Flaky tests at Google", "https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html"),
    ref("npm ci documentation", "https://docs.npmjs.com/cli/v10/commands/npm-ci/"),
  ],
  sections: [
    section(
      "trust",
      "A pipeline is only as useful as the trust people place in it",
      p(
        "CI/CD has been a recurring part of my work: GitHub Actions workflows at [Juduh](/work/mirrored-defense) that reduced manual deployment effort by over 60%, quality gates across products at Code Raccoon, and an Azure DevOps, Docker and Kubernetes pipeline at [Grundfos](/work/grundfos-flow) that cut release cycle time by about 40%. The lesson that held across all of them is that the technical setup matters less than whether developers believe the result.",
      ),
      note(
        "Illustrative example",
        "A pipeline runs lint, type checks, unit tests, integration tests and a build in one long job that takes eighteen minutes. An integration test fails randomly about one run in ten, so people get used to re-running it. One afternoon a genuine type error fails the same job, someone assumes it is the usual flake, re-runs, and merges when an unrelated retry happens to pass on a different commit. The bug reaches production through a pipeline that technically caught it.",
      ),
      p(
        "Slow feedback and noise do the same damage: they teach people that red does not mean broken. Everything below is about restoring that meaning.",
      ),
    ),
    section(
      "shape",
      "Order checks by cost, and fail fast",
      p(
        "Run the cheapest checks that catch the most common mistakes first, and run independent checks in parallel. A type error should fail a pull request in a minute or two, not after twelve minutes of integration tests.",
      ),
      diagram({
        label: "A pipeline ordered by cost",
        description:
          "A pull request triggers fast checks first: lint, type check and unit tests run in parallel. Only if they pass do the build and integration tests run. All of these are required checks before merge. After merge, the main branch deploys to staging, runs smoke tests, and then promotes to production.",
        mermaid: `
flowchart TB
    PR["Pull request"] --> L["Lint"]
    PR --> T["Type check"]
    PR --> U["Unit tests"]
    L --> B["Build"]
    T --> B
    U --> B
    L --> I["Integration tests"]
    T --> I
    U --> I
    B --> R{"All required checks green?"}
    I --> R
    R -- "Yes" --> M["Merge to main"]
    M --> S["Deploy to staging + smoke tests"]
    S --> P["Promote to production"]`,
        nodes: [
          "A pull request starts lint, type check and unit tests in parallel.",
          "When they pass, the build and integration tests run.",
          "All of these are required checks before merging.",
          "After merge, main deploys to staging and runs smoke tests.",
          "Then the release is promoted to production.",
        ],
      }),
      ul(
        "Seconds: formatting, lint and type checks. They catch a large share of mistakes for almost no cost.",
        "A minute or two: unit tests. Fast, isolated, no network.",
        "Several minutes: build and integration tests with real dependencies such as a database.",
        "After merge: deploy to a staging environment and run smoke tests against it.",
      ),
    ),
    section(
      "workflow",
      "A practical GitHub Actions workflow",
      p(
        "The example below shows the shape for a Node.js project. It uses version tags for readability; for production pipelines, pin third-party actions to a full commit SHA, as explained in [securing CI/CD pipelines](/articles/securing-ci-cd-pipelines-and-the-software-supply-chain).",
      ),
      code(
        "yaml",
        "Illustrative example: fast checks first, integration in parallel with build",
        `
name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read            # the default token can only read the repo

concurrency:
  group: ci-\${{ github.ref }}
  # Cancel superseded runs on pull requests, never on main.
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  fast:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test

  integration:
    needs: fast
    runs-on: ubuntu-latest
    timeout-minutes: 20
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 5s
          --health-retries 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run test:integration
        env:
          DATABASE_URL: postgres://postgres:postgres@localhost:5432/postgres

  build:
    needs: fast
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build`,
      ),
      h("Details that matter"),
      ul(
        "`npm ci` installs exactly what the lockfile specifies and fails if it is out of date. Never run `npm install` in CI.",
        "Dependency caching through `setup-node` saves minutes on every run without risking stale installs, because the cache key follows the lockfile.",
        "Concurrency groups cancel superseded pull request runs, so a developer pushing three commits in a row does not queue three full pipelines.",
        "Timeouts on every job stop a hung test from blocking the queue for hours.",
        "A read-only default token limits the damage if a step or dependency is compromised.",
      ),
    ),
    section(
      "required-checks",
      "Make the checks required, and keep main green",
      p(
        "A check that can be ignored will be ignored. Configure branch protection or rulesets so that the fast checks, integration tests and build must pass before merging, and require the branch to be up to date with main. When main does go red, fixing it is the team's top priority, ahead of new work, because every other pull request is now being tested against a broken base.",
      ),
    ),
    section(
      "flaky",
      "Treat flaky tests as bugs with owners",
      p(
        "A flaky test passes and fails without any change to the code. Google's testing team has written about how flaky tests at scale erode trust in the entire suite. The fix is never \"re-run until green\". It is a policy:",
      ),
      ul(
        "Track re-runs. A test that needs a retry to pass is flaky, even if nobody filed a bug.",
        "Quarantine flaky tests quickly: move them out of the required suite, with a ticket and an owner, so they stop training people to ignore red.",
        "Fix the cause. Common ones are shared state between tests, real time and timezones, random data, test order, and waiting on fixed sleeps instead of conditions.",
        "Set a deadline. A quarantined test that nobody fixes should be deleted or rewritten, not left to rot.",
      ),
    ),
    section(
      "what-to-test",
      "Put each kind of test where it belongs",
      p(
        "Not every test needs to run on every commit. Unit tests and type checks run on every push. Integration tests with real databases run on every pull request. Slower end-to-end tests across the whole system often fit better after merge, against staging, where they gate promotion to production rather than every pull request.",
      ),
      p(
        "The aim is a pull request pipeline that finishes in about ten minutes or less. Beyond that, developers switch context while they wait, and the feedback stops being part of the work.",
      ),
    ),
    section(
      "security",
      "Security in the pipeline",
      p(
        "A CI system holds credentials that can deploy to production, which makes it a high-value target. At minimum:",
      ),
      ul(
        "Give the default token read-only permissions, and grant write permissions per job only where needed.",
        "Never expose secrets to workflows triggered from forks.",
        "Add dependency and secret scanning as checks, so vulnerable packages and committed keys fail the build.",
        "Use short-lived cloud credentials through OpenID Connect instead of long-lived keys stored as secrets.",
      ),
      p(
        "This is a large enough subject for its own article: [securing CI/CD pipelines and the software supply chain](/articles/securing-ci-cd-pipelines-and-the-software-supply-chain).",
      ),
      note(
        "Trade-off",
        "Every required check slows merging a little, and some will occasionally block a change that was fine. That cost buys a main branch that is always releasable. Keep the set of required checks small and fast, and move slower checks to stages that gate deployment instead of every pull request.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Order checks by cost and run independent ones in parallel.",
        "Keep the pull request pipeline under about ten minutes.",
        "Use lockfile installs, dependency caching, concurrency groups and timeouts.",
        "Make the checks required, and fix a red main branch before anything else.",
        "Quarantine flaky tests with an owner and a deadline, and never normalise re-runs.",
        "Treat the pipeline as production infrastructure with its own security model.",
      ),
    ),
  ],
};
