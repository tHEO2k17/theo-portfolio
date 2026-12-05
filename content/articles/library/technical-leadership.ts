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

export const technicalLeadership: ArticleSource = {
  slug: "why-technical-leadership-is-more-than-just-writing-code",
  title: "Technical Leadership Is More Than Code",
  subtitle:
    "A team can merge every pull request on time and still miss the goal. The lead's job is making the contract, the owner and the definition of done visible before the work starts.",
  excerpt:
    "What a technical lead owns: agreed contracts between teams, a visible definition of done, review standards and the delivery system that lets coding time land.",
  publishedAt: "2025-10-30",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Leadership Notes",
  noteType: "Leadership Notes",
  tags: ["Technical Leadership", "Delivery", "API Contracts", "Teams", "Mentoring"],
  related: [
    "how-to-document-engineering-decisions-so-the-team-can-move-faster",
    "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
  ],
  readMore: [
    ref("OpenAPI Specification", "https://spec.openapis.org/oas/latest.html"),
    ref("RFC 9457: Problem Details for HTTP APIs", "https://www.rfc-editor.org/info/rfc9457/"),
    ref("Pact: consumer-driven contract testing", "https://docs.pact.io/"),
    ref("Michael Nygard: Documenting architecture decisions", "https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions"),
    ref("Malte Ubl: Design docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/"),
    ref("Google SRE book: Postmortem culture", "https://sre.google/sre-book/postmortem-culture/"),
  ],
  sections: [
    section(
      "green-but-late",
      "Green builds, merged pull requests, missed goal",
      p(
        "I have led engineering teams in a few shapes: as technical lead for five engineers split between Accra and Minnesota at [Juduh](/work/mirrored-defense), as Head of Technical Delivery for eleven engineers at Code Raccoon, and earlier as the developer who mentored juniors and introduced coding standards at Nsano. The most useful thing those roles taught me is that a team's output is rarely limited by how well individuals write code.",
      ),
      note(
        "Illustrative example",
        "A mobile squad and a backend squad each finish their sprint on time. Every pull request is reviewed and CI is green. On integration day the app cannot complete the flow: the backend renamed a field, returns errors in a different shape from the one the app parses, and nobody decided which team owned the retry behaviour. Each team did its job. Nobody did the job between the teams.",
      ),
      p(
        "That gap between teams, between tickets and between \"merged\" and \"working for users\" is where technical leadership actually lives.",
      ),
    ),
    section(
      "what-a-lead-owns",
      "What a technical lead owns",
      p(
        "A lead still writes code, and should, because it keeps their judgement grounded. But the work that only the lead is positioned to do is different:",
      ),
      ul(
        "Contracts between teams and systems: API shapes, error formats, events and who owns each.",
        "A definition of done that means \"a user can do the thing\", not \"my part is merged\".",
        "The delivery system: branching, review standards, CI quality gates and how releases happen.",
        "Decisions and their reasoning, written down where the team can find them.",
        "Growing people: reviews that teach, pairing, onboarding and honest feedback.",
      ),
      p(
        "None of these appear in a burndown chart, which is why they are easy to neglect when a deadline is close and coding feels like the productive thing to do.",
      ),
    ),
    section(
      "contract-first",
      "Agree the contract before anyone builds against it",
      p(
        "When two teams depend on the same interface, the cheapest moment to agree it is before either starts building. A contract-first flow makes that agreement a concrete artifact rather than a conversation people remember differently.",
      ),
      diagram({
        label: "Contract-first delivery across two teams",
        description:
          "The feature starts with an agreed API contract, reviewed and merged by both teams. The backend implements it while the mobile team builds against a mock generated from the same contract. Contract tests keep both sides honest, and the feature is done only when the end-to-end demo works on staging.",
        mermaid: `
flowchart TB
    P["Problem and acceptance criteria"] --> C["API contract PR (OpenAPI)"]
    C --> R{"Both teams approve?"}
    R -- "No" --> C
    R -- "Yes" --> B["Backend implements"]
    R -- "Yes" --> M["Mobile builds against mock"]
    B --> T["Contract tests in CI"]
    M --> T
    T --> D["End-to-end demo on staging"]`,
        nodes: [
          "Start with the problem and acceptance criteria.",
          "Write the API contract as an OpenAPI pull request.",
          "Both teams review it. If either objects, revise the contract.",
          "Once approved, the backend implements it while the mobile team builds against a mock from the same contract.",
          "Contract tests run in CI for both sides.",
          "The feature is done when the end-to-end demo works on staging.",
        ],
      }),
      p(
        "An OpenAPI document is a good format because it is precise, reviewable as a diff, and can generate mocks, clients and validation. The error format deserves as much attention as the success path; RFC 9457 Problem Details is a sensible default that both sides can parse consistently.",
      ),
      code(
        "yaml",
        "Illustrative example: agreeing the error shape, not just the happy path",
        `
components:
  schemas:
    Problem:            # RFC 9457 Problem Details
      type: object
      required: [type, title, status]
      properties:
        type:   { type: string, format: uri }
        title:  { type: string }
        status: { type: integer }
        detail: { type: string }
        code:   { type: string, example: "ACCOUNT_NOT_VERIFIED" }`,
      ),
    ),
    section(
      "definition-of-done",
      "Make done mean done",
      p(
        "Most delivery surprises come from different people holding different meanings of \"done\". Writing the definition on the epic, in a few lines, removes the ambiguity. It takes ten minutes and saves days.",
      ),
      code(
        "markdown",
        "Illustrative example: a definition of done on an epic",
        `
## Done means
- Contract: openapi/transfers.yaml merged before mobile work starts
- Owner: backend squad owns the API and its error codes
- Both clients handle every documented error code
- Demo: a staging user completes a transfer end to end
- Monitoring: failed transfers appear on the delivery dashboard`,
      ),
    ),
    section(
      "delivery-system",
      "Build the delivery system, not just the features",
      p(
        "A lead's leverage comes from the systems everyone works inside. At Juduh that meant automating deployments with GitHub Actions, which reduced manual deployment effort by over 60%, alongside QA gates, code review standards and branching conventions. At Code Raccoon it meant CI/CD quality gates and shared standards across several products. The specifics differ; the principle is the same.",
      ),
      h("Review standards that teach"),
      p(
        "Reviews are the most frequent teaching moment a team has. Agree what reviewers look for, such as correctness, tests, naming, security-sensitive changes and observability, and what they do not argue about because a formatter or linter decides it. Prefer questions to commands, and explain the reason behind a request so the next pull request does not need the same comment.",
      ),
      h("Quality gates that people trust"),
      p(
        "Automated gates only work if they are fast and reliable. A slow or flaky pipeline teaches people to ignore red builds, which is worse than no pipeline. Investing in CI is investing in the team's attention. The article on [CI that catches regressions early](/articles/how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early) covers how.",
      ),
    ),
    section(
      "distributed-teams",
      "Leading across time zones",
      p(
        "Distributed teams make every implicit agreement fail faster. When half the team is asleep while the other half works, a question that would take thirty seconds across a desk can cost a day. What helps:",
      ),
      ul(
        "Write decisions down by default, in the repository or the ticket, not in a call.",
        "Use the overlap hours for discussion and the rest for focused work.",
        "Make handoffs explicit: what was done, what is blocked, and who needs to answer what.",
        "Record short demos instead of scheduling them, so nobody has to attend at midnight.",
      ),
    ),
    section(
      "people",
      "Growing people is part of the output",
      p(
        "A lead who is the best coder on the team and the bottleneck for every decision has built a team that cannot scale. The measure is whether the team makes good decisions without you. That means delegating real ownership, including of things you would do differently, giving feedback early and specifically, and making onboarding a documented path rather than a week of shadowing.",
      ),
      note(
        "Trade-off",
        "Everything in this article costs time that could go into features. A two-person team building a prototype does not need contract reviews and formal definitions of done. Add process when the cost of misunderstanding starts to exceed the cost of writing things down, and remove it when it stops paying.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Own the work between teams: contracts, error formats and ownership.",
        "Agree interfaces as reviewable artifacts before anyone builds against them.",
        "Write a definition of done that describes a working user outcome.",
        "Invest in fast, trusted quality gates and review standards.",
        "Measure yourself by the decisions the team makes without you.",
      ),
      p(
        "Much of this comes down to writing things down at the right moment. [Documenting engineering decisions](/articles/how-to-document-engineering-decisions-so-the-team-can-move-faster) covers the lightest way I know to do that.",
      ),
    ),
  ],
};
