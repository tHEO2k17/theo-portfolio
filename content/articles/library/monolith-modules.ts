import {
  AUTHOR,
  type ArticleSource,
  code,
  diagram,
  h,
  note,
  ol,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const monolithModules: ArticleSource = {
  slug: "how-to-refactor-a-monolith-into-clearer-modules-without-breaking-everything",
  title: "Refactoring a Monolith Into Modules Safely",
  subtitle:
    "A rewrite freezes the product. A seam lets you keep shipping. Characterisation tests, narrow module interfaces and enforced import rules turn a tangled codebase into modules one slice at a time.",
  excerpt:
    "How to refactor a monolith into modules without a rewrite: characterisation tests, narrow interfaces, branch by abstraction and import rules enforced in CI.",
  publishedAt: "2025-08-12",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Architecture Notes",
  noteType: "Architecture Notes",
  tags: ["Monolith", "Refactoring", "Modular Architecture", "Testing"],
  related: [
    "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
    "how-to-document-engineering-decisions-so-the-team-can-move-faster",
    "tenant-isolation-in-multi-tenant-saas",
  ],
  readMore: [
    ref("Martin Fowler: Monolith First", "https://martinfowler.com/bliki/MonolithFirst.html"),
    ref("Martin Fowler: Strangler Fig Application", "https://martinfowler.com/bliki/StranglerFigApplication.html"),
    ref("Martin Fowler: Branch By Abstraction", "https://martinfowler.com/bliki/BranchByAbstraction.html"),
    ref("Martin Fowler: articles on evolutionary design", "https://martinfowler.com/tags/evolutionary%20design.html"),
    ref("ESLint: no-restricted-imports", "https://eslint.org/docs/latest/rules/no-restricted-imports"),
  ],
  sections: [
    section(
      "seam-not-rewrite",
      "You need a seam, not a rewrite",
      p(
        "Every growing codebase reaches the point where a change to billing breaks notifications, nobody is sure which code owns customer data, and someone suggests splitting everything into microservices. The instinct is sound: the boundaries are wrong. The proposed cure is usually too big.",
      ),
      p(
        "A big-bang rewrite or extraction freezes feature work for months, has to reproduce years of undocumented behaviour, and often ships late with new bugs. Martin Fowler's argument for starting with a monolith applies in reverse too: you rarely know the right service boundaries until the modules inside a monolith have shown you where they are.",
      ),
      note(
        "Illustrative example",
        "Billing code calls the email sender directly, reads the notifications table to check what was sent, and imports a helper from the user profile folder. Notifications in turn imports billing types to format receipts. Neither can change without the other, and tests for one need fixtures for both.",
      ),
      p(
        "The goal of this article is a modular monolith: one deployable, with modules that own their code and data and talk to each other through narrow interfaces. That structure is valuable on its own, and it is the only safe starting point if you later extract a service.",
      ),
    ),
    section(
      "target",
      "What the target looks like",
      diagram({
        label: "From tangled imports to module interfaces",
        description:
          "Before: billing, notifications and accounts import each other's internals in every direction. After: each module exposes a small public interface, other modules call only that interface, and each module owns its own tables.",
        mermaid: `
flowchart TB
    subgraph Before
        B1["billing/*"] <--> N1["notifications/*"]
        B1 <--> A1["accounts/*"]
        N1 <--> A1
    end
    subgraph After
        B2["billing"] --> NI["notifications (index)"]
        B2 --> AI["accounts (index)"]
        NI --> N2["internals"]
        AI --> A2["internals"]
    end
    Before ~~~ After`,
        nodes: [
          "Before: billing, notifications and accounts import each other's internal files in every direction.",
          "After: billing calls only the public interfaces of notifications and accounts.",
          "Each interface hides that module's internals.",
        ],
      }),
      ul(
        "A module has a public entry point, such as an `index.ts` or a service class, and everything else is private.",
        "Other modules depend only on that entry point, never on internal files.",
        "A module owns its tables. Other modules ask it for data instead of querying them.",
        "Dependencies between modules point one way. Cycles are the first thing to break.",
      ),
    ),
    section(
      "characterisation-tests",
      "Pin current behaviour before moving anything",
      p(
        "Refactoring means changing structure without changing behaviour, which is impossible to verify if you do not know what the behaviour is. In a codebase with thin tests, start with characterisation tests: tests that record what the code does today, including its quirks, at the boundary you are about to change.",
      ),
      code(
        "ts",
        "Illustrative example: recording current behaviour at the seam",
        `
describe("billing → notifications (characterisation)", () => {
  it("sends one receipt email when an invoice is paid", async () => {
    const mailer = fakeMailer();
    const app = buildApp({ mailer });

    await app.billing.markInvoicePaid(invoiceId);

    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]).toMatchObject({
      template: "receipt",
      to: "customer@example.com",
    });
  });
});`,
      ),
      p(
        "These tests do not need to be elegant. Their job is to fail loudly if the refactor changes anything a user would notice. Once the new structure is in place, you can replace them with better tests at the new interfaces.",
      ),
    ),
    section(
      "branch-by-abstraction",
      "Move one dependency at a time with branch by abstraction",
      p(
        "Branch by abstraction is a way to make a large structural change in small, releasable steps on the main branch. You introduce an interface in front of the code you want to change, move callers to it one by one, then swap or reorganise what sits behind it.",
      ),
      diagram({
        label: "Branch by abstraction, step by step",
        description:
          "Introduce an interface over the existing code. Move callers to the interface one at a time, releasing after each. Build or reorganise the implementation behind the interface. Switch over, and delete the old direct paths. The system works and can ship at every step.",
        mermaid: `
flowchart TB
    S1["1. Add an interface over existing code"] --> S2["2. Move callers to it, one per release"]
    S2 --> S3["3. Reorganise code behind it"]
    S3 --> S4["4. Switch over, behind a flag if risky"]
    S4 --> S5["5. Delete old direct imports"]`,
        nodes: [
          "Add an interface in front of the existing code.",
          "Move callers to the interface, one per release.",
          "Reorganise the code behind the interface.",
          "Switch over, behind a feature flag if the change is risky.",
          "Delete the old direct imports.",
        ],
      }),
      code(
        "ts",
        "Illustrative example: billing stops reaching into notifications",
        `
// Before: billing imports a notifications internal
import { sendReceipt } from "@/modules/notifications/email/send-receipt";

// Step 1: notifications exposes a narrow public interface
// notifications/index.ts
export interface Notifications {
  invoicePaid(input: { invoiceId: string; customerId: string }): Promise<void>;
}
export { createNotifications } from "./notifications.service";

// Step 2: billing depends on the interface, injected at startup
export class BillingService {
  constructor(private readonly notifications: Notifications) {}

  async markInvoicePaid(invoiceId: string) {
    const invoice = await this.invoices.markPaid(invoiceId);
    await this.notifications.invoicePaid({
      invoiceId,
      customerId: invoice.customerId,
    });
  }
}`,
      ),
      p(
        "Notice that billing now says what happened (an invoice was paid), not how to react (send a receipt email). Notifications decides what that means. That shift is what makes the modules independent.",
      ),
    ),
    section(
      "enforce",
      "Enforce the boundary, or it will erode",
      p(
        "A boundary that exists only in a diagram will be crossed by the next person in a hurry. Make the rule executable. In a TypeScript codebase, ESLint's `no-restricted-imports` rule can forbid importing another module's internals, and it fails CI the moment someone tries.",
      ),
      code(
        "js",
        "Illustrative example: only public module entry points may be imported",
        `
// eslint.config.js
export default [
  {
    files: ["src/modules/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          // Modules import each other through the @/modules alias.
          // "@/modules/billing" is allowed; "@/modules/billing/internal" is not.
          group: ["@/modules/*/*"],
          message: "Import another module through its index, not its internals.",
        }],
      }],
    },
  },
];`,
      ),
      p(
        "Other ecosystems have equivalents, such as architecture tests in .NET and Java, or package visibility rules. Whatever the tool, the boundary should fail a build, not a code review.",
      ),
    ),
    section(
      "data",
      "Data ownership is the hard part",
      p(
        "Moving code is the easy half. The harder half is that modules often share tables. Until each module owns its data, they are still coupled through the database, and extracting either one later will be painful.",
      ),
      ol(
        "List which modules read and write each table. Shared writers are the first problem.",
        "Choose one owner per table. Other modules go through the owner's interface for reads and writes.",
        "Replace cross-module joins with calls or with read models the owning module publishes.",
        "Only then consider separate schemas or databases.",
      ),
    ),
    section(
      "slices",
      "Refactor in slices that can stop halfway",
      p(
        "Every step should leave the system shippable and better than before, so that if priorities change and the work stops, nothing is left half-broken. Edges are the safest place to start: routes, handlers and the calls between modules, before deep domain logic. Track progress in a way the team can see, such as the number of cross-module internal imports, falling release by release.",
      ),
      h("When extraction to a service makes sense"),
      p(
        "Once a module has a clean interface and owns its data, extracting it into a separate service is mostly operational work. Do it when there is a concrete reason, such as independent scaling, a separate team, or a different security boundary. If there is no such reason, a well-structured modular monolith is simpler to run, test and deploy. When you do extract, the strangler fig approach, routing traffic gradually from the old path to the new one, keeps the change reversible.",
      ),
      note(
        "Trade-off",
        "Interfaces and injected dependencies add indirection, and enforced import rules occasionally get in the way of a quick fix. That friction is the point: it makes coupling a visible decision instead of an accident. Keep interfaces small, and resist adding one where there is only one caller and no boundary to protect.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Aim for a modular monolith first. Extract services only for a concrete reason.",
        "Write characterisation tests at the seam before changing it.",
        "Use branch by abstraction to move one dependency at a time, shipping at each step.",
        "Let modules announce events, not command each other's internals.",
        "Enforce boundaries in CI, and give every table one owning module.",
      ),
      p(
        "Each of these decisions is worth recording, because the reasons fade faster than the code. See [documenting engineering decisions with ADRs](/articles/how-to-document-engineering-decisions-so-the-team-can-move-faster).",
      ),
    ),
  ],
};
