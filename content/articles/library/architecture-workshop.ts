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

export const architectureWorkshop: ArticleSource = {
  slug: "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
  title: "Architecture Workshops That End in a Decision",
  subtitle:
    "A workshop that starts with \"let's discuss the architecture\" ends in opinions. One that starts with a decision question, real constraints and agreed criteria ends with an owner and a next step.",
  excerpt:
    "How to run an architecture workshop that ends in a decision: one question, constraints and criteria up front, timeboxed options, a live record and an owner.",
  publishedAt: "2025-06-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Architecture Notes",
  noteType: "Architecture Notes",
  tags: ["Architecture", "Workshops", "Decisions", "Facilitation", "Planning"],
  related: [
    "how-to-document-engineering-decisions-so-the-team-can-move-faster",
    "why-technical-leadership-is-more-than-just-writing-code",
    "threat-modelling-a-web-application-before-it-ships",
  ],
  readMore: [
    ref("Michael Nygard: Documenting architecture decisions", "https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions"),
    ref("MADR: Markdown Architectural Decision Records", "https://adr.github.io/madr/"),
    ref("Malte Ubl: Design docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/"),
    ref("Threat Modeling Manifesto", "https://www.threatmodelingmanifesto.org/"),
  ],
  sections: [
    section(
      "two-workshops",
      "Exploration is not a decision",
      p(
        "Architecture workshops have a reputation for being long, abstract and inconclusive, and the reputation is often earned. In my experience leading delivery across teams and products, the difference between a workshop that helps and one that does not is almost entirely decided before anyone enters the room.",
      ),
      note(
        "Illustrative example",
        "A team books two hours to \"discuss the notification architecture\". The conversation drifts between microservices, event buses and a vendor someone read about. Each participant argues from a different assumption about scale, budget and deadlines. The session ends with a whiteboard photo and no owner. A second session, framed as \"Should order notifications in v1 use direct HTTP calls or a message queue?\", with the constraints written down beforehand, reaches a decision in fifty minutes.",
      ),
      p(
        "The first session explored; the second decided. Both have their place, but a workshop needs to know which one it is.",
      ),
    ),
    section(
      "shape",
      "The shape of a workshop that decides",
      diagram({
        label: "Before, during and after an architecture workshop",
        description:
          "Before the session, write the decision question, constraints, criteria and options in a pre-read. During it, confirm context, walk through options against the criteria, decide or name what is missing, and record it live. Afterwards, the owner writes an ADR and the follow-ups are tracked.",
        mermaid: `
flowchart TB
    subgraph Before
        Q["Decision question"] --> K["Constraints and criteria"]
        K --> O["Options in a pre-read"]
    end
    subgraph During
        C["Confirm context"] --> E["Evaluate options"]
        E --> D{"Enough to decide?"}
        D -- "Yes" --> R["Decision and owner"]
        D -- "No" --> G["Name the missing evidence"]
    end
    subgraph After
        A["ADR within days"] --> F["Tracked follow-ups"]
    end
    O --> C
    R --> A
    G --> F`,
        nodes: [
          "Before: write the decision question, the constraints and criteria, and the options in a pre-read.",
          "During: confirm the context, evaluate the options against the criteria.",
          "If there is enough to decide, record the decision and its owner.",
          "If not, name the evidence that is missing and who will get it.",
          "After: the owner writes an ADR within days, and follow-ups are tracked.",
        ],
      }),
    ),
    section(
      "before",
      "Before: most of the work happens here",
      h("Write one decision question"),
      p(
        "A good question is specific, has a scope and can be answered. \"What should our architecture be?\" cannot. \"Which storage should we use for audit events, given that we must retain them for seven years and query them rarely?\" can. If you cannot write the question, the workshop is not ready, and what you need first is exploration, perhaps a short spike or a design document.",
      ),
      h("Write down the constraints and criteria"),
      p(
        "Arguments in workshops are usually disagreements about unstated assumptions. Make them explicit in advance: deadline, budget, team size and skills, expected load, compliance requirements, operational capacity. Then agree the criteria the options will be judged against, and roughly how they rank. Agreeing that operational simplicity matters more than peak throughput, before options are on the table, prevents most of the circular debate.",
      ),
      h("Send a pre-read"),
      p(
        "Circulate one page a few days before: the question, constraints, criteria, two to four candidate options with known pros and cons, and any data. Ask people to comment in writing. In distributed teams especially, this lets people in other time zones contribute without attending, and it means the session starts from shared understanding rather than building it.",
      ),
      h("Invite the people who will live with it"),
      p(
        "Include the engineers who will build and operate the result, someone who understands the product need, and anyone whose approval the decision requires. Security and operations should be in the room, not consulted afterwards. Keep it small; six to eight people is usually the most that can decide together.",
      ),
    ),
    section(
      "during",
      "During: facilitate towards the question",
      code(
        "markdown",
        "Illustrative example: a 60-minute agenda",
        `
## Decision: v1 order notifications, direct HTTP or a queue?

 5 min  Restate the question, constraints and criteria (no debate yet)
10 min  Questions on the pre-read; correct any wrong facts
25 min  Walk each option against the criteria, one at a time
10 min  Decide, or name exactly what evidence is missing
10 min  Owner, follow-ups, ADR author, review date`,
      ),
      ul(
        "Separate the facilitator from the strongest opinion holder where possible. The facilitator protects the question and the timebox.",
        "Evaluate options against the agreed criteria, one at a time, rather than letting the discussion jump between them.",
        "Sketch the options at the same level of detail. A detailed diagram of one option beside a vague box for another biases the room.",
        "Ask what would have to be true for each option to be the right choice. It surfaces assumptions quickly.",
        "Include security and failure modes explicitly: what happens when this component is down, slow or compromised? A short threat modelling pass fits naturally here.",
        "Record decisions and open questions live, where everyone can see them.",
      ),
    ),
    section(
      "deciding",
      "Decide, or say exactly why you cannot",
      p(
        "Not every workshop can end in a decision, and forcing one without enough information is worse than waiting. But \"we need to think about it more\" is not an outcome. If the group cannot decide, it should name precisely what is missing, who will find it out and by when, and when the decision will be made.",
      ),
      p(
        "When the group is split, the decision belongs to a named owner, usually the technical lead or the person accountable for the system. Consensus is pleasant but not required. What is required is that everyone understands the decision, the reasons and the conditions under which it would be revisited.",
      ),
    ),
    section(
      "after",
      "After: the output is a page, not a photo",
      p(
        "Within a day or two, the owner turns the outcome into a short written record, ideally an architecture decision record in the repository. The record captures the question, context, options considered, the decision and its consequences. Whiteboard photos and slides are supporting material at best.",
      ),
      code(
        "text",
        "Illustrative example: the workshop output",
        `
Question   v1 order notifications: direct HTTP or a queue?
Decision   Direct HTTP from the order service for v1, behind a
           Notifications interface so the transport can change.
Why        Two consumers, low volume, team has no queue experience
           and the launch is in six weeks.
Rejected   Queue now: better isolation, but new infrastructure to
           run and learn before launch.
Revisit    When a third consumer appears or volume passes 50 msg/s.
Owner      Platform lead. ADR 0018 by Friday.
Follow-up  Spike on managed queue options after launch (owner named).`,
      ),
      p(
        "The fastest way to tell whether a workshop worked is to look at the next day. If people are building something they were not building before, it helped. For how to write the record itself, see [documenting engineering decisions with ADRs](/articles/how-to-document-engineering-decisions-so-the-team-can-move-faster).",
      ),
      note(
        "Trade-off",
        "Preparing a proper pre-read takes a few hours, which can feel excessive for a one-hour meeting. It is usually the cheapest part of the decision. For small, reversible choices, skip the workshop entirely: one person proposes in a pull request and the team comments.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ol(
        "Write one specific decision question, or admit you need exploration first.",
        "Agree constraints and ranked criteria before options are debated.",
        "Send a pre-read and collect written comments.",
        "Facilitate option by option against the criteria, and record live.",
        "End with a decision and an owner, or a named gap with a date.",
        "Turn the outcome into an ADR within days.",
      ),
    ),
  ],
};
