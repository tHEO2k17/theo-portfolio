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

export const observabilityLoop: ArticleSource = {
  slug: "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
  title: "Instrumenting the User Journey, Not Just Servers",
  subtitle:
    "A green dashboard can hide users failing silently. Instrument the steps people take, alert on their outcomes, and review the signals with product after every release.",
  excerpt:
    "How a feature team builds a feedback loop: structured events for each user step, outcome metrics, SLO-based alerts on user impact and a review after releases.",
  publishedAt: "2025-07-16",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Field Notes",
  noteType: "Field Notes",
  tags: ["Observability", "Metrics", "Logging", "Alerting", "Product"],
  related: [
    "how-to-debug-a-production-incident-without-guessing",
    "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
    "kubernetes-deployments-with-helm-and-argo-cd",
  ],
  readMore: [
    ref("Google SRE book: Monitoring distributed systems", "https://sre.google/sre-book/monitoring-distributed-systems/"),
    ref("Google SRE book: Service level objectives", "https://sre.google/sre-book/service-level-objectives/"),
    ref("OpenTelemetry documentation", "https://opentelemetry.io/docs/"),
    ref("Prometheus: Metric and label naming", "https://prometheus.io/docs/practices/naming/"),
    ref("Prometheus: Instrumentation", "https://prometheus.io/docs/practices/instrumentation/"),
    ref("OWASP Logging Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"),
  ],
  sections: [
    section(
      "green-chart",
      "The chart was green; the users were not",
      p(
        "Most teams start with infrastructure monitoring: CPU, memory, request rates and error rates per service. Those signals matter, but they describe the servers, not the people using them. A feature can be failing for a large share of users while every server graph looks healthy.",
      ),
      note(
        "Illustrative example",
        "A new onboarding flow launches and the activation chart looks strong, because it counts users who started onboarding. Support tickets say otherwise. Many users stall at phone verification, where an SMS provider times out in some regions. The API returns a polite 200 with a retry message, so the error rate is flat. Nothing alerts, because nothing was measuring whether people finished.",
      ),
      p(
        "The fix is to instrument the journey: every meaningful step a user takes, and whether it succeeded. Then alert on that, and review it with the people who own the product.",
      ),
    ),
    section(
      "journey",
      "Start from the journey, not the service map",
      p(
        "For each important feature, write down the steps a user goes through and what success means at each one. These steps become the names of your events and metrics, and they give engineers and product a shared vocabulary.",
      ),
      diagram({
        label: "An onboarding journey with an outcome at every step",
        description:
          "Each step of onboarding, from starting sign-up to the first successful transaction, emits an event with its outcome. Counting completed steps against started ones shows where users drop out, which server metrics alone cannot show.",
        mermaid: `
flowchart TB
    A["Started sign-up"] --> B["Verified phone"]
    B --> C["Verified identity"]
    C --> D["Funded wallet"]
    D --> E["First transaction"]
    B -. "failed or abandoned" .-> X["Drop-off by step"]
    C -. "failed or abandoned" .-> X
    D -. "failed or abandoned" .-> X`,
        nodes: [
          "Started sign-up.",
          "Verified phone.",
          "Verified identity.",
          "Funded wallet.",
          "First transaction.",
          "Each step can fail or be abandoned, and those outcomes are counted per step to show where users drop off.",
        ],
      }),
      p(
        "The metric that would have caught the illustrative problem above is simply the share of phone verifications that succeed. It does not need a new tool, only a decision to measure outcomes rather than activity.",
      ),
    ),
    section(
      "signals",
      "Three signals, each with a job",
      h("Structured logs for detail"),
      p(
        "Logs answer \"what happened to this request or this user?\". Write them as structured JSON with consistent field names, so they can be filtered and grouped instead of searched as text. Include a request or trace ID, the step, the outcome and an error code that is stable enough to count.",
      ),
      code(
        "json",
        "Illustrative example: one structured event for one step",
        `
{
  "ts": "2026-03-18T09:41:07.512Z",
  "level": "warn",
  "event": "onboarding.step_completed",
  "step": "verify_phone",
  "outcome": "failed",
  "errorCode": "sms_timeout",
  "provider": "sms-b",
  "region": "gh-accra",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "userId": "usr_7Q2X"
}`,
      ),
      h("Metrics for trends and alerts"),
      p(
        "Metrics answer \"how often, how fast, how many?\" cheaply over time. Count step outcomes and measure latency with histograms. Follow your metrics system's naming conventions; in Prometheus, counters end in `_total` and units are part of the name.",
      ),
      code(
        "ts",
        "Illustrative example: outcome and latency metrics with prom-client",
        `
import { Counter, Histogram } from "prom-client";

export const onboardingSteps = new Counter({
  name: "onboarding_steps_total",
  help: "Onboarding steps by step and outcome",
  labelNames: ["step", "outcome"] as const,
});

export const smsSendDuration = new Histogram({
  name: "sms_send_duration_seconds",
  help: "Time to hand an SMS to the provider",
  labelNames: ["provider"] as const,
  buckets: [0.1, 0.25, 0.5, 1, 2, 5, 10],
});

// in the handler
onboardingSteps.inc({ step: "verify_phone", outcome: "failed" });`,
      ),
      p(
        "Keep label values to small, known sets. A label such as `userId` or a raw URL creates a new time series per value and can overwhelm the metrics backend. High-cardinality detail belongs in logs and traces.",
      ),
      h("Traces for the path between services"),
      p(
        "Traces answer \"where did the time go, and which hop failed?\" across services. OpenTelemetry provides vendor-neutral APIs and SDKs for traces, metrics and logs, and propagates a trace ID across service calls so all three can be correlated.",
      ),
    ),
    section(
      "alerts",
      "Alert on user impact, not on causes",
      p(
        "The Google SRE book makes a distinction worth adopting: page on symptoms that users feel, and use cause-based signals such as CPU for diagnosis on dashboards. A page should mean that people are being affected now and a human needs to act.",
      ),
      code(
        "yaml",
        "Illustrative example: a Prometheus alert on a step's failure ratio",
        `
groups:
  - name: onboarding
    rules:
      - alert: PhoneVerificationFailing
        expr: |
          sum(rate(onboarding_steps_total{step="verify_phone",outcome="failed"}[10m]))
            /
          sum(rate(onboarding_steps_total{step="verify_phone"}[10m]))
            > 0.05
        for: 10m
        labels:
          severity: page
        annotations:
          summary: More than 5% of phone verifications have failed for 10 minutes`,
      ),
      p(
        "The threshold should come from an objective the team has agreed, not from a guess. A service level objective, such as \"99% of phone verifications succeed over 28 days\", turns reliability into a number product and engineering can both reason about, and tells you how much failure you can afford before it becomes the priority.",
      ),
      ul(
        "Every page should be actionable. If the response is always \"wait and see\", it should not page.",
        "Alerts link to a dashboard and a short runbook.",
        "Review noisy alerts monthly, and delete or tune the ones nobody acts on.",
      ),
    ),
    section(
      "the-loop",
      "Close the loop with product",
      p(
        "Instrumentation only becomes a feedback loop when someone looks at it on a schedule and decides something. After each meaningful release, spend fifteen minutes with the product owner on the journey metrics: did completion change, where are people dropping off, and what does the error breakdown say?",
      ),
      diagram({
        label: "The release feedback loop",
        description:
          "Ship a change with instrumentation, observe journey metrics and errors, review them with product, decide what to fix or try next, and ship again.",
        mermaid: `
flowchart TB
    S["Ship with instrumentation"] --> O["Observe journey and errors"]
    O --> R["Review with product"]
    R --> D["Decide: fix, iterate or stop"]
    D --> S`,
        nodes: [
          "Ship a change with instrumentation.",
          "Observe the journey metrics and errors.",
          "Review them with product.",
          "Decide to fix, iterate or stop.",
          "Ship again.",
        ],
      }),
      p(
        "In operational software, such as the field and device dashboards I worked on at [Grundfos](/work/grundfos-flow), the same loop applies to operators rather than customers: are the people relying on the system getting what they need from it, and how would we know if they were not?",
      ),
    ),
    section(
      "security-and-privacy",
      "Security and privacy in telemetry",
      ul(
        "Logs are a common source of data leaks. Never log passwords, tokens, full card or account numbers, or one-time codes, and mask personal data such as phone numbers.",
        "Use internal IDs rather than names or emails to correlate events.",
        "Log security-relevant events deliberately: sign-ins, failed authorisation, permission changes and admin actions, with who, what and when.",
        "Restrict who can read production logs, and set retention periods that match what you actually need.",
      ),
      note(
        "Trade-off",
        "Telemetry costs money to store and attention to maintain, and too many dashboards are as unhelpful as none. Start with the two or three journeys that matter most to the business, instrument them well, and expand only when a question comes up that the existing signals cannot answer.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Define the user journey first, and name events and metrics after its steps.",
        "Measure outcomes, not just activity: completed versus started, succeeded versus attempted.",
        "Use structured logs for detail, metrics for trends and alerts, and traces for paths.",
        "Page on user-facing symptoms against an agreed objective.",
        "Review journey metrics with product after every meaningful release.",
      ),
      p(
        "When an alert does fire, the same signals drive the investigation. See [debugging production without guessing](/articles/how-to-debug-a-production-incident-without-guessing).",
      ),
    ),
  ],
};
