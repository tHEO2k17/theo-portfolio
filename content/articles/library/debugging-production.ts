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

export const debuggingProduction: ArticleSource = {
  slug: "how-to-debug-a-production-incident-without-guessing",
  title: "Debugging Production Without Guessing",
  subtitle:
    "Under pressure, the first plausible theory feels like the answer. Stabilise first, compare failing requests with healthy ones, and change nothing you cannot explain.",
  excerpt:
    "A method for production incidents: stabilise first, compare failing with healthy requests, test one hypothesis at a time, keep a timeline, close detection gaps.",
  publishedAt: "2025-09-10",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Field Notes",
  noteType: "Field Notes",
  tags: ["Incidents", "Debugging", "Production", "Observability", "SRE"],
  related: [
    "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
    "top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer",
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
  ],
  readMore: [
    ref("Google SRE book: Effective troubleshooting", "https://sre.google/sre-book/effective-troubleshooting/"),
    ref("Google SRE book: Postmortem culture", "https://sre.google/sre-book/postmortem-culture/"),
    ref("Google SRE book: Monitoring distributed systems", "https://sre.google/sre-book/monitoring-distributed-systems/"),
    ref("OpenTelemetry: Traces", "https://opentelemetry.io/docs/concepts/signals/traces/"),
    ref("git-bisect documentation", "https://git-scm.com/docs/git-bisect"),
  ],
  sections: [
    section(
      "first-theory",
      "The first plausible theory is usually wrong",
      p(
        "Production incidents compress time. Alerts are firing, someone senior is asking for an update, and a chat channel fills with theories. In that atmosphere, the first explanation that fits the timing tends to win, and the team acts on it before checking it.",
      ),
      note(
        "Illustrative example",
        "The checkout error rate rises an hour after a deploy. CPU and memory look normal. The team rolls back. The errors continue, because the cause was a payment provider rejecting requests from one region after a certificate change on their side. The rollback cost twenty minutes and removed a good release, and nobody had yet looked at which requests were failing.",
      ),
      p(
        "Nothing about that response was careless. It was simply guessing, and guessing under pressure feels like action. The alternative is a method that is just as fast but driven by evidence.",
      ),
    ),
    section(
      "the-loop",
      "The loop: stabilise, observe, isolate, verify",
      diagram({
        label: "Incident response loop",
        description:
          "First decide whether users need protecting now, and mitigate if so. Then observe the symptom, isolate it by comparing failing and healthy requests, form one hypothesis and test it. If the test confirms it, fix and verify recovery. If not, return to observing. Every step is recorded in the timeline.",
        mermaid: `
flowchart TB
    A["Alert or report"] --> B{"Users harmed now?"}
    B -- "Yes" --> M["Mitigate: flag off, failover, rollback"]
    B -- "No" --> O["Observe the symptom"]
    M --> O
    O --> I["Isolate: failing vs healthy"]
    I --> H["One hypothesis"]
    H --> T{"Evidence confirms it?"}
    T -- "No" --> O
    T -- "Yes" --> F["Fix and verify recovery"]
    F --> P["Postmortem"]`,
        nodes: [
          "An alert or user report arrives.",
          "If users are being harmed now, mitigate first: turn off a feature flag, fail over or roll back.",
          "Observe the symptom precisely.",
          "Isolate it by comparing failing requests with healthy ones.",
          "Form one hypothesis and test it.",
          "If the evidence does not confirm it, go back to observing.",
          "If it does, fix the cause and verify that the system has recovered.",
          "Finish with a postmortem.",
        ],
      }),
      h("Stabilise before you diagnose"),
      p(
        "Mitigation and diagnosis are different jobs. If users are losing money or data, stop the harm first with the safest available lever: a feature flag, traffic shifted to a healthy region, or a rollback. A rollback chosen as mitigation is fine. A rollback chosen as a diagnosis is a guess. Know which one you are doing, and say so in the channel.",
      ),
    ),
    section(
      "observe",
      "Describe the symptom precisely",
      p(
        "\"Checkout is broken\" is not a symptom. \"`POST /payments` returns 502 for about 30% of requests since 14:02 UTC\" is. Before anyone proposes a cause, write down what is failing, since when, how much, and how you know. The precision itself often points to the cause, and it gives you a way to tell whether a change helped.",
      ),
      ul(
        "What is failing: which endpoint, screen or job, and with what error.",
        "Since when: the first bad data point, not the first alert.",
        "How much: a rate or a count, compared with normal.",
        "Who is affected: everyone, or a subset.",
      ),
    ),
    section(
      "isolate",
      "Isolate by comparing failing and healthy requests",
      p(
        "The most powerful question in an incident is: what do the failing requests have in common that the healthy ones do not? Split the failures by every dimension you have: region, app version, client platform, endpoint, tenant, payment provider, host, deploy. A cause that affects only one value of one dimension is usually obvious once you look.",
      ),
      code(
        "bash",
        "Illustrative example: grouping failures from structured logs",
        `
# Count 5xx responses on one route by region, app version and provider
jq -r 'select(.route == "POST /payments" and .status >= 500)
       | [.region, .appVersion, .provider] | @tsv' app.log \\
  | sort | uniq -c | sort -rn | head

#  412  eu-west  4.18.0  provider-b
#    3  eu-west  4.18.0  provider-a
#    2  us-east  4.18.0  provider-b`,
      ),
      p(
        "In this illustrative output the failures cluster on one provider in one region, across the same app version that is healthy elsewhere. That rules out the deploy and points at the provider path. This only works if your logs are structured and carry those dimensions, which is the strongest argument for investing in [structured logging and metrics](/articles/how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts) before you need them.",
      ),
      h("Follow one request end to end"),
      p(
        "Once you have narrowed the scope, pick a single failing request and follow it through every service using its trace or correlation ID. Distributed tracing, for example with OpenTelemetry, shows exactly which hop failed and how long each took. Without tracing, a request ID that every service logs is the minimum.",
      ),
    ),
    section(
      "hypotheses",
      "One hypothesis, one change, one result",
      p(
        "Write each hypothesis down before acting on it, with the evidence that would confirm or refute it. Then make one change and check that evidence. Changing several things at once might fix the symptom, but you will not know why, and you may have introduced a second problem.",
      ),
      code(
        "text",
        "Illustrative example: an incident timeline kept as you go",
        `
14:02  First 502s on POST /payments (dashboard, eu-west)
14:09  Alert fires; incident opened, Ama is incident lead
14:12  Hypothesis: 14:00 deploy. Evidence: us-east on same version is healthy. Rejected.
14:18  Failures grouped: 97% provider-b, eu-west only
14:21  Hypothesis: provider-b TLS change. Evidence: handshake errors in egress logs. Confirmed.
14:24  Mitigation: route eu-west payments to provider-a (flag payments.provider_override)
14:27  Error rate back to baseline
14:40  Provider-b confirms certificate rotation; CA bundle updated, override removed 15:30`,
      ),
      p(
        "The timeline is also your communication. Anyone joining the incident can read it instead of asking for a summary, and it becomes the backbone of the postmortem.",
      ),
    ),
    section(
      "roles",
      "Give the incident a lead",
      p(
        "When several people debug in parallel without coordination, they step on each other's changes and duplicate work. Even on a small team, one person should own the incident: they keep the timeline, decide on mitigations, and handle communication, while others investigate. The lead does not need to be the most senior engineer; they need to keep the process moving.",
      ),
    ),
    section(
      "postmortem",
      "The postmortem should fix the detection gap",
      p(
        "A useful postmortem is blameless and specific. It asks how the system allowed the problem, not who caused it, and it ends with actions that have owners. The question I find most valuable is: why did it take as long as it did to find the cause?",
      ),
      ol(
        "What happened, from the timeline.",
        "Impact: who was affected, for how long, and how badly.",
        "Root cause and contributing factors.",
        "Detection: how we found out, and how we could have found out sooner.",
        "Actions, each with an owner and a date.",
      ),
      p(
        "In the illustrative example, the fix to the provider path was small. The more important actions were alerting on payment failures per provider and region, and recording outbound TLS errors with the provider name, so the next problem of this kind takes minutes to isolate.",
      ),
    ),
    section(
      "security",
      "Security during incidents",
      ul(
        "Be careful what you paste into chat. Logs and request dumps can contain tokens, personal data or card details.",
        "Temporary access granted to debug should be time-limited and revoked afterwards.",
        "If an incident might be a security event, such as unexpected access or data leaving the system, preserve logs before restarting or redeploying anything.",
        "Debug endpoints and verbose logging turned on during an incident must be turned off after it.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Mitigate first when users are harmed, and say clearly that it is mitigation.",
        "Describe the symptom precisely before discussing causes.",
        "Isolate by comparing failing and healthy requests across every dimension you have.",
        "Test one written hypothesis at a time, and keep a timeline as you go.",
        "End the postmortem with actions that shorten the next detection.",
      ),
      p(
        "The same habits work on a quiet afternoon with a local bug. They are introduced for newer developers in [starting again as a junior developer](/articles/top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer).",
      ),
    ),
  ],
};
