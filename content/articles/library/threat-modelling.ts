import {
  AUTHOR,
  type ArticleSource,
  diagram,
  h,
  note,
  ol,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const threatModelling: ArticleSource = {
  slug: "threat-modelling-a-web-application-before-it-ships",
  title: "Threat Modelling a Web Application Before It Ships",
  subtitle:
    "Threat modelling is not a specialist ritual. Four questions, a data flow diagram with trust boundaries and STRIDE as a prompt list will find design flaws while they are still cheap to fix.",
  excerpt:
    "A practical threat modelling walkthrough for a web app: four questions, a data flow diagram with trust boundaries, STRIDE per element and testable mitigations.",
  publishedAt: "2026-12-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Security Notes",
  noteType: "Security Notes",
  tags: ["Threat Modelling", "Application Security", "STRIDE", "Secure Design"],
  related: [
    "authorisation-bugs-that-hide-in-apis",
    "securing-ci-cd-pipelines-and-the-software-supply-chain",
    "how-to-plan-and-run-a-technical-architecture-workshop-that-actually-helps",
  ],
  readMore: [
    ref("Threat Modeling Manifesto", "https://www.threatmodelingmanifesto.org/"),
    ref("OWASP Threat Modeling Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html"),
    ref("Microsoft Learn: Threat Modeling Tool threats (STRIDE)", "https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats"),
    ref("OWASP Application Security Verification Standard", "https://asvs.owasp.org/"),
    ref("OWASP Top 10", "https://owasp.org/projects/top-ten"),
    ref("NIST SP 800-218: Secure Software Development Framework", "https://csrc.nist.gov/pubs/sp/800/218/final"),
  ],
  sections: [
    section(
      "why",
      "Find design flaws while they are cheap",
      p(
        "Many serious security problems are not coding mistakes. They are design decisions: an endpoint that trusts an ID from the client, a webhook nobody verifies, an admin function reachable from the public API, a storage bucket that serves files to anyone with the URL. By the time a scanner or a penetration test finds them, they are built into the system and expensive to change.",
      ),
      p(
        "Threat modelling is the practice of looking at a design and asking what could go wrong before it is built or shipped. It does not need special tools or a security team. It needs the people who understand the system, an hour or two, and a structured way to think. This article walks through a lightweight approach I use as part of my application security practice, applied to an illustrative application. It is a design technique for engineering teams, not a substitute for a professional security assessment.",
      ),
    ),
    section(
      "four-questions",
      "Four questions",
      p(
        "The Threat Modeling Manifesto, written by a group of practitioners, reduces the process to four questions. They are a good frame because each produces something concrete.",
      ),
      ol(
        "What are we working on? A model of the system, usually a data flow diagram.",
        "What can go wrong? A list of threats.",
        "What are we going to do about it? Mitigations, each one a decision: fix, reduce, accept or transfer.",
        "Did we do a good enough job? A review of the model, the threats and whether the mitigations actually exist.",
      ),
    ),
    section(
      "example-system",
      "What are we working on: an illustrative invoicing app",
      p(
        "To keep this concrete, take an illustrative small invoicing product. Businesses sign in, create invoices, and send customers a link to view and pay them. A background worker renders invoice PDFs and sends email. A payment provider calls a webhook when an invoice is paid.",
      ),
      diagram({
        label: "Data flow diagram with trust boundaries",
        description:
          "Users' browsers and the payment provider sit on the internet. They reach the application through the API, which is inside the application boundary along with a background worker. The API and worker use a database and object storage in the data boundary. The worker sends email through an external provider. Every arrow that crosses a boundary is a place to look for threats.",
        mermaid: `
flowchart TB
    subgraph Internet["Internet (untrusted)"]
        U["Business user browser"]
        C["Customer browser"]
        PP["Payment provider"]
    end
    subgraph App["Application boundary"]
        API["API"]
        W["PDF and email worker"]
    end
    subgraph Data["Data boundary"]
        DB[("Database")]
        S3[("Object storage")]
    end
    EM["Email provider"]
    U -- "HTTPS + session" --> API
    C -- "invoice link" --> API
    PP -- "webhook" --> API
    API --> DB
    API --> W
    W --> S3
    W --> EM`,
        nodes: [
          "Internet, untrusted: business users' browsers, customers' browsers and the payment provider.",
          "Business users call the API over HTTPS with a session. Customers open an invoice link. The payment provider calls a webhook.",
          "Application boundary: the API and a PDF and email worker. The API hands work to the worker.",
          "Data boundary: the API reads and writes the database; the worker writes PDFs to object storage.",
          "The worker sends email through an external email provider.",
        ],
      }),
      p(
        "The diagram does not need to be pretty or complete. It needs to show the processes, the data stores, the external entities, the flows between them and the trust boundaries those flows cross. Boundaries are where data changes hands between parties who trust each other differently, and that is where most threats live.",
      ),
    ),
    section(
      "stride",
      "What can go wrong: STRIDE as a prompt list",
      p(
        "STRIDE, which originated at Microsoft, is a mnemonic for six categories of threat. Its value is not as a taxonomy but as a checklist that stops a team from thinking only about the attacks they have heard of. Walk each element and each boundary-crossing flow in the diagram and ask the six questions.",
      ),
      ul(
        "Spoofing: can someone pretend to be another user, service or system?",
        "Tampering: can someone change data in transit or at rest that they should not?",
        "Repudiation: can someone deny doing something because there is no reliable record?",
        "Information disclosure: can someone see data they should not?",
        "Denial of service: can someone make the system unavailable or too expensive to run?",
        "Elevation of privilege: can someone do something their role does not allow?",
      ),
      h("Applying it to the example"),
      ol(
        "Payment webhook to API (spoofing, tampering): anyone can send a fake \"invoice paid\" event.",
        "Customer invoice link (information disclosure): sequential invoice IDs let anyone enumerate other invoices.",
        "`GET /invoices/:id` (information disclosure, elevation of privilege): the API checks that the user is signed in, but not that the invoice belongs to their organisation.",
        "Object storage (information disclosure): PDFs are served from public URLs that never expire.",
        "Business user session (spoofing): the session token is stored in `localStorage`, where any cross-site scripting bug can read it.",
        "Invoice updates (repudiation): there is no record of who changed an amount or marked an invoice as paid.",
        "Worker to email provider (tampering, information disclosure): invoice notes are rendered into email HTML without escaping.",
        "PDF generation (denial of service): unlimited regeneration requests can tie up the worker queue.",
      ),
      p(
        "Each of these is ordinary, and each is easy to miss when building features one ticket at a time. Several of them, such as number 3, are among the most common API vulnerabilities in practice, which is why [authorisation bugs in APIs](/articles/authorisation-bugs-that-hide-in-apis) gets its own article.",
      ),
    ),
    section(
      "mitigations",
      "What are we going to do about it",
      p(
        "For each threat, decide. Most will be fixed or reduced; some may be accepted, with the acceptance written down and owned. A good mitigation is specific enough to test. The list below follows the same numbering as the threats.",
      ),
      ol(
        "Fix: verify the provider's signature on every webhook, and confirm the payment status with the provider's API. Verified by a test that an unsigned webhook gets 401.",
        "Fix: use unguessable random tokens in customer links, with an expiry. Verified by a test that an unknown token gets 404.",
        "Fix: scope every invoice query by the caller's organisation ID. Verified by a test that another organisation's invoice gets 404.",
        "Fix: keep the bucket private and serve PDFs through short-lived signed URLs. Verified by a test that a URL is rejected after expiry.",
        "Reduce: move the session to an `HttpOnly`, `Secure`, `SameSite` cookie and add a strict Content Security Policy. Verified by header checks in CI.",
        "Fix: write an append-only audit entry for every change to money or status. Verified by a test that an update creates an entry.",
        "Fix: escape all user content in email templates. Verified by a test that a script tag renders as text.",
        "Reduce: rate-limit regeneration per organisation and deduplicate jobs by invoice ID. Verified by a load test and a queue-depth alert.",
      ),
      p(
        "The last column is what turns a threat model from a document into protection. Each mitigation becomes a ticket with a test, and many of those tests can run in CI permanently. OWASP's Application Security Verification Standard is a useful source of precise, testable requirements when you need more detail than a one-line mitigation.",
      ),
    ),
    section(
      "good-enough",
      "Did we do a good enough job",
      p(
        "Review the model at the end of the session and again before release. Are all the boundary-crossing flows covered? Does every threat have a decision and an owner? Do the mitigations exist in the code, with tests? Was anything accepted that someone with authority has not agreed to accept?",
      ),
      diagram({
        label: "Threat modelling as part of delivery",
        description:
          "Model the design, identify threats, decide on mitigations and turn them into tickets with tests. Review before release. When the design changes, the model is updated and the cycle repeats for the changed parts.",
        mermaid: `
flowchart TB
    M["Model the design"] --> T["Identify threats"]
    T --> D["Decide: fix, reduce, accept"]
    D --> K["Tickets with tests"]
    K --> R["Review before release"]
    R --> X{"Design changed?"}
    X -- "Yes" --> M
    X -- "No" --> Z["Keep the model with the code"]`,
        nodes: [
          "Model the design.",
          "Identify threats.",
          "Decide whether to fix, reduce or accept each one.",
          "Turn decisions into tickets with tests.",
          "Review before release.",
          "If the design changes, update the model and repeat for the changed parts. Otherwise keep the model with the code.",
        ],
      }),
    ),
    section(
      "running-it",
      "Running a session",
      ul(
        "Timebox it: an hour for a feature, a half day for a new system. A short session that happens beats a thorough one that does not.",
        "Bring the people who know the system: developers, someone from operations, and product for the business impact. Security expertise helps but is not required to start.",
        "Draw the diagram together. Disagreements about how the system works are findings in themselves.",
        "Focus on new or changed parts. You do not need to remodel the whole system for every feature.",
        "Record the output next to the code, for example as an ADR or a markdown file in the repository.",
      ),
      note(
        "Trade-off",
        "Threat modelling finds design-level problems well and implementation bugs poorly. It complements code review, automated scanning and, for higher-risk systems, independent security testing; it does not replace them. Its main cost is time, and its main failure is being done once and never updated.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Use the four questions to structure the work and produce concrete outputs.",
        "Draw a data flow diagram and mark trust boundaries; look hardest where flows cross them.",
        "Use STRIDE as a prompt list per element and flow, not as a taxonomy exercise.",
        "Make every mitigation testable, and put the tests in CI.",
        "Update the model when the design changes, and keep it with the code.",
      ),
    ),
  ],
};
