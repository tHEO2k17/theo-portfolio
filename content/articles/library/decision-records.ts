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

export const decisionRecords: ArticleSource = {
  slug: "how-to-document-engineering-decisions-so-the-team-can-move-faster",
  title: "Documenting Engineering Decisions With ADRs",
  subtitle:
    "Teams lose days re-arguing decisions whose reasons nobody wrote down. A short architecture decision record, kept next to the code, answers the question once.",
  excerpt:
    "How to document engineering decisions with lightweight ADRs: what to record, a short template, where to keep them, how to review them and when to replace them.",
  publishedAt: "2025-07-02",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Leadership Notes",
  noteType: "Leadership Notes",
  tags: ["Documentation", "ADRs", "Architecture", "Decisions", "Teams"],
  related: [
    "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
    "why-technical-leadership-is-more-than-just-writing-code",
    "how-to-refactor-a-monolith-into-clearer-modules-without-breaking-everything",
  ],
  readMore: [
    ref("Michael Nygard: Documenting architecture decisions", "https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions"),
    ref("MADR: Markdown Architectural Decision Records", "https://adr.github.io/madr/"),
    ref("adr.github.io: Architectural decision records", "https://adr.github.io/"),
    ref("Malte Ubl: Design docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/"),
  ],
  sections: [
    section(
      "same-debate",
      "The same debate, three meetings in a row",
      p(
        "Decisions are cheap to make and expensive to remember. In every team I have led, from five engineers across two continents to eleven across several products, the costliest documentation gap was not missing API docs. It was missing reasons.",
      ),
      note(
        "Illustrative example",
        "A team debates whether reporting queries should use a cache layer or a read replica. They choose the replica. Two months later a new engineer asks why there is no cache, and the debate reopens. Three people remember different reasons. A month after that it happens again. Each discussion is reasonable; together they cost more engineering time than the decision itself.",
      ),
      p(
        "The cure is light: one short document per significant decision, written when it is made, stored where the code lives. Michael Nygard described this format in 2011 as an architecture decision record, or ADR, and it has held up because it is small enough that people actually write it.",
      ),
    ),
    section(
      "what-to-record",
      "What counts as a decision worth recording",
      p(
        "Not every choice needs an ADR. Record decisions that are expensive to reverse, that affect more than one person's work, or that someone is likely to question later. A useful test: if a capable new engineer would look at the code and ask \"why did they do it this way?\", the answer belongs in an ADR.",
      ),
      ul(
        "Choice of database, queue, framework or hosting platform.",
        "Boundaries: how modules or services are split, and who owns which data.",
        "Cross-cutting conventions: error format, authentication approach, API versioning.",
        "Security-relevant choices: where secrets live, how tenants are isolated, what is logged.",
        "Deliberate trade-offs, such as accepting eventual consistency or a known limitation.",
      ),
    ),
    section(
      "template",
      "A template short enough to use",
      p(
        "The value of an ADR is in the context and the rejected options, not the conclusion. The conclusion is visible in the code; the reasons are not. Keep the format short so writing one takes fifteen minutes, not an afternoon. MADR is a well-known template; the version below is a trimmed form of the same idea.",
      ),
      code(
        "markdown",
        "Illustrative example: an ADR in the repository",
        `
# 0007. Serve reporting queries from a read replica

Status: Accepted (2025-06-11)
Deciders: platform team

## Context
Dashboard queries run long aggregations on the primary database and
slow down checkout at peak times. Reports may be up to five minutes stale.

## Decision
Route all reporting queries to a PostgreSQL read replica.

## Options considered
- Read replica (chosen): no new consistency model for developers;
  replication lag is acceptable for reports.
- Cache layer: faster reads, but invalidation rules for dozens of
  report variants would be error-prone.
- Separate analytics store: right long-term, too much work for now.

## Consequences
- Reports can lag by seconds to minutes; the UI shows "as of" times.
- A replica adds cost and a component to monitor.
- Revisit if reports need data fresher than one minute.`,
      ),
      p(
        "Note what makes this useful later: the constraints at the time (five minutes of staleness was fine), the alternatives and why they lost, and the condition under which the decision should be revisited.",
      ),
    ),
    section(
      "lifecycle",
      "ADRs are immutable; decisions are not",
      p(
        "An accepted ADR is a record of what was decided and why at that time. When circumstances change, do not rewrite it. Write a new ADR that supersedes it and link the two. The history of why the team changed its mind is often as valuable as either decision.",
      ),
      diagram({
        label: "Lifecycle of an architecture decision record",
        description:
          "An ADR starts as proposed and is reviewed. It becomes accepted or rejected. An accepted ADR can later be deprecated, or superseded by a newer ADR that links back to it.",
        mermaid: `
stateDiagram-v2
    direction TB
    [*] --> Proposed
    Proposed --> Accepted: review agrees
    Proposed --> Rejected: review declines
    Accepted --> Superseded: newer ADR replaces it
    Accepted --> Deprecated: no longer relevant
    Rejected --> [*]
    Superseded --> [*]
    Deprecated --> [*]`,
        nodes: [
          "Proposed: written and open for review.",
          "Accepted: the review agrees. Rejected: the review declines, and the record stays as history.",
          "An accepted ADR can later be superseded by a newer ADR that links back to it.",
          "Or it can be deprecated when it no longer applies.",
        ],
      }),
    ),
    section(
      "where",
      "Keep them next to the code, and review them like code",
      p(
        "ADRs belong in the repository, in a folder such as `docs/decisions`, numbered in order. They are versioned with the code they explain, searchable with the same tools, and visible in the same review process. A wiki page drifts out of sight; a file in the repository shows up in pull requests and search results.",
      ),
      code(
        "text",
        "Illustrative example: a decisions folder",
        `
docs/decisions/
  0001-record-architecture-decisions.md
  0004-use-postgresql.md
  0007-reporting-from-read-replica.md
  0009-problem-details-for-api-errors.md
  0012-tenant-isolation-with-row-level-security.md
  0015-cache-for-exchange-rates.md        supersedes part of 0007`,
      ),
      h("Propose through a pull request"),
      p(
        "Opening an ADR as a pull request turns the review into a written, asynchronous discussion, which works much better for distributed teams than a meeting. Reviewers comment on the options and consequences; the merge is the acceptance. Link the ADR from the code it affects, for example in a comment above the module that implements it.",
      ),
    ),
    section(
      "adrs-and-design-docs",
      "ADRs, design docs and workshops",
      p(
        "An ADR records one decision. A design document explores a larger problem and may produce several decisions; it is a thinking tool. An architecture workshop gathers people to make or shape a decision together. They fit together naturally: a workshop or design doc explores the options, and each decision that comes out of it gets a short ADR. The article on [architecture workshops that end in a decision](/articles/how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps) covers the first half.",
      ),
    ),
    section(
      "security",
      "Security decisions deserve records too",
      p(
        "Security choices are some of the most frequently questioned and the most dangerous to reverse casually. Why are tokens stored this way? Why is this endpoint public? Why does this service have write access to that bucket? An ADR is the right place to record the threat considered, the control chosen and the risk accepted, so that later changes are made knowingly. Keep sensitive details, such as specific weaknesses that are not yet fixed, out of public repositories.",
      ),
      note(
        "Trade-off",
        "Writing ADRs takes time, and a folder of stale, unloved records is worse than none. Keep the bar for writing one clear, keep each one short, and make superseding a habit. If the team stops reading them, write fewer and better ones rather than more.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Record decisions that are costly to reverse or likely to be questioned.",
        "Spend the words on context, rejected options and consequences.",
        "Keep ADRs in the repository and propose them through pull requests.",
        "Never edit an accepted ADR; supersede it and link the two.",
        "Write down when a decision should be revisited.",
      ),
    ),
  ],
};
