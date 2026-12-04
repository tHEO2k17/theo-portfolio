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

export const aiWorkflow: ArticleSource = {
  slug: "how-to-use-ai-tools-in-a-software-workflow-without-losing-engineering-judgment",
  title: "Using AI Tools Without Losing Engineering Judgement",
  subtitle:
    "AI assistants are fast and confidently wrong in exactly the places reviews skim. Treat generated code as untrusted input: give it context, read every line, and prove the edge cases.",
  excerpt:
    "How to use AI coding tools without losing judgement: where they help, where they mislead, a review checklist for generated code and the security risks to watch.",
  publishedAt: "2025-06-18",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Engineering Notes",
  noteType: "Engineering Notes",
  tags: ["AI Tools", "Code Review", "Workflow", "Security", "Testing"],
  related: [
    "top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer",
    "securing-ci-cd-pipelines-and-the-software-supply-chain",
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
  ],
  readMore: [
    ref("OWASP Top 10 for LLM Applications", "https://genai.owasp.org/llm-top-10/"),
    ref("NIST AI Risk Management Framework", "https://www.nist.gov/itl/ai-risk-management-framework"),
    ref("NIST SP 800-218: Secure Software Development Framework", "https://csrc.nist.gov/pubs/sp/800/218/final"),
    ref("OWASP Secrets Management Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"),
  ],
  sections: [
    section(
      "plausible",
      "Plausible is not the same as correct",
      p(
        "I use AI tools regularly in my own work: for scaffolding, for summarising unfamiliar code, for drafting tests and for repetitive transformations. The speed is real. So is a particular failure mode: output that looks exactly like code a competent person would write, and is wrong in a way that only shows up on inputs nobody thought to try.",
      ),
      note(
        "Illustrative example",
        "An assistant drafts a parser for optional metadata on an imported record. It is tidy, well named and passes the tests that were written alongside it, which all use complete records. In production, some rows have `metadata: null` and others have an empty `items` array. The parser throws on both. The review approved it because the diff looked familiar, and familiar code gets skimmed.",
      ),
      p(
        "The problem is not that the tool made a mistake; people make the same one. The problem is that generated code arrives looking finished, and that appearance lowers the reviewer's guard exactly where it should be highest.",
      ),
    ),
    section(
      "where-it-helps",
      "Where AI tools earn their place",
      ul(
        "Boilerplate with a clear pattern to follow: a new endpoint shaped like the existing ones, a test file in the house style, a migration.",
        "Explaining unfamiliar code, error messages or configuration, as a starting point for reading the source yourself.",
        "Drafting test cases, especially when you ask specifically for edge cases and failure paths.",
        "Mechanical refactors and conversions across many files, checked by the type system and tests.",
        "First drafts of documentation, commit messages and summaries, which you then correct.",
      ),
      h("Where to be most careful"),
      ul(
        "Security-sensitive code: authentication, authorisation, cryptography, input handling and anything touching secrets.",
        "Concurrency, money, time zones and dates, where plausible code is very often subtly wrong.",
        "Library and API usage, where tools can invent functions, options or versions that do not exist.",
        "New dependencies. Assistants sometimes suggest package names that do not exist or are not the package you meant; check every new dependency before installing it.",
      ),
    ),
    section(
      "workflow",
      "A workflow that keeps the engineer accountable",
      p(
        "The principle I work by is simple: whoever merges the code owns it, regardless of who or what typed it. In practice that means a few deliberate steps between generating and merging.",
      ),
      diagram({
        label: "Human-owned AI-assisted change",
        description:
          "Decide whether the task suits an assistant. If it does, give it the relevant context and constraints, then generate. Read every line and check edge cases with tests. If anything is unclear or wrong, revise or write it by hand. Only after tests, security checks and review pass does the change merge.",
        mermaid: `
flowchart TB
    A["Task"] --> B{"Suitable for an assistant?"}
    B -- "No" --> H["Write it by hand"]
    B -- "Yes" --> C["Give context and constraints"]
    C --> D["Generate a draft"]
    D --> E["Read every line"]
    E --> F["Test edge cases and failures"]
    F --> G{"Correct and understood?"}
    G -- "No" --> C
    G -- "Yes" --> R["Normal review and CI"]
    H --> R`,
        nodes: [
          "Decide whether the task suits an assistant. If not, write it by hand.",
          "If it does, give the assistant the relevant context and constraints.",
          "Generate a draft.",
          "Read every line.",
          "Test edge cases and failure paths.",
          "If the result is wrong or not understood, go back and refine.",
          "When it is correct and understood, it goes through normal review and CI like any other change.",
        ],
      }),
      h("Context in, quality out"),
      p(
        "Most poor output comes from poor context. Give the assistant the types, the existing patterns it should follow, the constraints (\"must handle null metadata\", \"amounts are integers in minor units\"), and the tests it must pass. Ask it to list assumptions and edge cases before writing code; the list is often more useful than the code.",
      ),
    ),
    section(
      "review",
      "Review generated code as untrusted input",
      p(
        "Generated code should get more scrutiny in review, not less. A checklist helps reviewers resist the familiar-diff effect:",
      ),
      code(
        "text",
        "A review checklist for AI-assisted changes",
        `
1. Inputs: null, empty, missing, malformed, very large. Handled?
2. Errors: what happens when each call fails? Is anything swallowed?
3. APIs: does every function and option actually exist in our version?
4. Dependencies: is every new package real, maintained and necessary?
5. Security: authorisation, validation, injection, secrets, logging of data.
6. Tests: do they test behaviour, or just restate the implementation?
7. Understanding: can the author explain every line without the tool?`,
      ),
      p(
        "The last question matters most. If the author cannot explain a line, it is not ready, no matter how clean it looks.",
      ),
      code(
        "ts",
        "Illustrative example: the fix is to validate the shape, not to trust it",
        `
import { z } from "zod";

const Metadata = z
  .object({
    items: z.array(z.object({ label: z.string() })).default([]),
  })
  .nullable();

export function firstLabel(raw: unknown): string | null {
  const parsed = Metadata.safeParse(raw);
  if (!parsed.success || parsed.data === null) return null;
  return parsed.data.items[0]?.label ?? null;
}

// Tests written for the cases production actually contains
it.each([null, {}, { items: [] }, { items: [{ label: "A" }] }])(
  "handles %j",
  (input) => expect(() => firstLabel(input)).not.toThrow(),
);`,
      ),
    ),
    section(
      "security",
      "Security and confidentiality",
      p(
        "AI tools introduce risks beyond wrong code. Treat these as part of the development process, in the same spirit as NIST's Secure Software Development Framework:",
      ),
      ul(
        "Do not paste secrets, credentials, customer data or confidential client code into tools your organisation has not approved for that data.",
        "Check your organisation's policy on which tools may see which repositories, and follow it.",
        "Generated code can reproduce insecure patterns it has seen. Run the same static analysis, dependency and secret scanning on it as on everything else.",
        "If you build features that call a language model, read the OWASP Top 10 for LLM Applications. Prompt injection, sensitive information disclosure, improper output handling and excessive agency are design problems, not edge cases.",
      ),
      note(
        "Trade-off",
        "Careful review takes away some of the speed that made the tool attractive. It is still usually faster than writing everything by hand, and the time saved should go into exactly the places tools are weakest: edge cases, failure paths and security. If verifying a suggestion takes longer than writing the code, write the code.",
      ),
    ),
    section(
      "juniors",
      "A note for newer developers",
      p(
        "AI tools make it easy to produce code you do not understand, which is the fastest way to stop learning. Use them to explain, to quiz you and to review your own code, and write the important parts yourself until you could have written the generated version unaided. The fundamentals in [starting again as a junior developer](/articles/top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer) are what make you a good judge of a tool's output.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Whoever merges the code owns it, however it was written.",
        "Give tools context and constraints, and ask for assumptions and edge cases first.",
        "Review generated code as untrusted input, with a checklist.",
        "Verify every API, option and dependency the tool introduces.",
        "Keep secrets and confidential code out of unapproved tools.",
      ),
    ),
  ],
};
