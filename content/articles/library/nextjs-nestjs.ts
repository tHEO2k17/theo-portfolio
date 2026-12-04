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

export const nextjsNestjs: ArticleSource = {
  slug: "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
  title: "Next.js and NestJS: Keeping the Request Path Fast",
  subtitle:
    "Most slow APIs are doing work the user is not waiting for. Separate the fast answer from the background work, and make the handoff between them reliable.",
  excerpt:
    "How to keep a Next.js and NestJS stack fast: answer on the request path, move slow side effects to queues, make jobs idempotent and trace requests into jobs.",
  publishedAt: "2025-11-26",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Architecture Notes",
  noteType: "Architecture Notes",
  tags: ["Next.js", "NestJS", "Queues", "APIs", "Reliability"],
  related: [
    "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
    "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
    "kubernetes-deployments-with-helm-and-argo-cd",
  ],
  readMore: [
    ref("NestJS: Queues", "https://docs.nestjs.com/techniques/queues"),
    ref("NestJS: Validation", "https://docs.nestjs.com/techniques/validation"),
    ref("BullMQ documentation", "https://docs.bullmq.io/"),
    ref("microservices.io: Transactional outbox", "https://microservices.io/patterns/data/transactional-outbox.html"),
    ref("Next.js documentation", "https://nextjs.org/docs"),
    ref("OWASP Mass Assignment Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html"),
  ],
  sections: [
    section(
      "the-split",
      "A good split with the wrong boundaries inside it",
      p(
        "A common shape for a modern product is a Next.js frontend for the web and a NestJS API behind it. I have built and led NestJS API work professionally, and I use Next.js for my own projects, including this site. The split between the two is usually right: Next.js handles rendering, routing and the first paint; the API owns contracts, data and side effects.",
      ),
      p(
        "Where these systems get slow and fragile is inside the API. Controllers accumulate work that has nothing to do with answering the user: sending email, writing audit records, calling webhooks, generating PDFs, syncing to a CRM. Each one adds latency and a new way for the request to fail.",
      ),
      note(
        "Illustrative example",
        "A signup endpoint creates the user, sends a welcome email, writes an audit row and notifies a webhook before it responds. On a quiet day it takes 400 ms. When the email provider slows down, it takes eight seconds, the load balancer times out, the client retries, and some users get two accounts. Nothing is broken line by line; the request path is simply carrying work the user is not waiting for.",
      ),
    ),
    section(
      "request-path",
      "Decide what the user is actually waiting for",
      p(
        "For every endpoint, separate two lists. The first is what must be true before the user gets an answer: the input is valid, the user may do this, and the core record is saved. The second is everything else. The first list runs in the request. The second is handed to a queue and runs in a worker.",
      ),
      diagram({
        label: "Request path and background path",
        description:
          "The browser calls Next.js, which calls the NestJS API. The API validates, authorises, saves the record and enqueues a job, then answers immediately. A separate worker takes the job from the queue and sends email, writes audit records and calls webhooks, retrying on failure.",
        mermaid: `
flowchart TB
    B["Browser"] --> N["Next.js server"]
    N --> A["NestJS controller"]
    A --> V["Validate and authorise"]
    V --> DB[("Database")]
    V --> Q[["Queue"]]
    A -. "fast answer" .-> N
    Q --> W["Worker"]
    W --> E["Email"]
    W --> H["Webhooks"]
    W --> L["Audit log"]`,
        nodes: [
          "The browser calls the Next.js server, which calls the NestJS controller.",
          "The controller validates and authorises the request, saves the record in the database and adds a job to the queue.",
          "The controller answers straight away.",
          "A worker takes the job from the queue and sends email, calls webhooks and writes the audit log, retrying failures independently.",
        ],
      }),
      p(
        "The user gets a fast, predictable answer whose latency depends only on your database. Slow or flaky third parties now affect a worker that can retry them, not a person staring at a spinner.",
      ),
    ),
    section(
      "queues-in-nest",
      "Queues in NestJS",
      p(
        "NestJS has first-class queue support through `@nestjs/bullmq`, which wraps BullMQ on top of Redis. The controller stays thin, the service saves and enqueues, and a processor does the slow work.",
      ),
      code(
        "ts",
        "Illustrative example: enqueue in the service, process in a worker",
        `
@Injectable()
export class SignupService {
  constructor(
    private readonly users: UsersRepository,
    @InjectQueue("email") private readonly emailQueue: Queue,
  ) {}

  async signup(dto: SignupDto, requestId: string) {
    const user = await this.users.create(dto);

    await this.emailQueue.add(
      "welcome",
      { userId: user.id, requestId },
      {
        jobId: \`welcome-\${user.id}\`, // one welcome job per user, even if retried
        attempts: 5,
        backoff: { type: "exponential", delay: 2000 },
      },
    );

    return { id: user.id };
  }
}

@Processor("email")
export class EmailProcessor extends WorkerHost {
  constructor(
    private readonly users: UsersRepository,
    private readonly mailer: Mailer,
  ) {
    super();
  }

  async process(job: Job<{ userId: string; requestId: string }>) {
    const user = await this.users.findById(job.data.userId);
    if (!user || user.welcomeSentAt) return; // safe to run twice
    await this.mailer.sendWelcome(user);
    await this.users.markWelcomeSent(user.id);
  }
}`,
      ),
      h("Every job must be safe to run twice"),
      p(
        "Queues deliver at least once. A worker can crash after sending an email but before marking the job complete, and the job will run again. Design jobs to be idempotent: check whether the effect already happened, use deterministic job IDs to avoid duplicates, and pass identifiers rather than whole objects so the worker reads current data.",
      ),
    ),
    section(
      "outbox",
      "The gap between saving and enqueuing",
      p(
        "There is still a small window in the example above: the user row is committed, and then the process dies before the job is added. The user exists but never gets a welcome email. For a welcome email that may be acceptable. For a payment notification or a webhook a partner depends on, it is not.",
      ),
      p(
        "The transactional outbox pattern closes the gap. Instead of talking to the queue directly, the service writes an outbox row in the same database transaction as the business record. A relay process reads unsent outbox rows and publishes them to the queue, marking them sent. Either both the record and its event are saved, or neither is.",
      ),
      diagram({
        label: "Transactional outbox",
        description:
          "The API writes the business record and an outbox row in one database transaction. A relay polls the outbox, publishes each unsent event to the queue and marks it as sent. Workers consume from the queue.",
        mermaid: `
sequenceDiagram
    participant API
    participant DB as Database
    participant Relay
    participant Q as Queue
    API->>DB: BEGIN
    API->>DB: INSERT user
    API->>DB: INSERT outbox event
    API->>DB: COMMIT
    Relay->>DB: Read unsent events
    Relay->>Q: Publish event
    Relay->>DB: Mark event sent`,
        nodes: [
          "The API opens a transaction, inserts the user and an outbox event, and commits both together.",
          "The relay reads unsent outbox events from the database.",
          "The relay publishes each event to the queue and marks it as sent.",
        ],
      }),
      p(
        "The relay can publish an event twice if it crashes between publishing and marking, so the idempotent-worker rule still applies. The outbox guarantees nothing is lost; idempotency makes duplicates harmless.",
      ),
    ),
    section(
      "nextjs-side",
      "Keeping the Next.js side honest",
      p(
        "The frontend has its own version of the same discipline. A few rules I follow in Next.js projects:",
      ),
      ul(
        "Fetch on the server where possible, so the browser receives HTML and data in one round trip instead of a waterfall of client requests.",
        "Show async work as a state, not a fake success. If the API says the welcome email is pending, the interface can say so.",
        "Keep secrets on the server. Any environment variable prefixed with `NEXT_PUBLIC_` is compiled into the client bundle and visible to everyone.",
        "Do not reimplement API validation or authorisation in the frontend and trust it. The API remains the authority.",
      ),
    ),
    section(
      "validation-and-security",
      "Validate at the edge of the API",
      p(
        "Keeping controllers thin also means rejecting bad input before it reaches a service. NestJS's `ValidationPipe` with class-validator does this declaratively. Two options are worth enabling globally: `whitelist`, which strips properties that are not declared on the DTO, and `forbidNonWhitelisted`, which rejects the request instead. Together they defend against mass assignment, where a client sets fields such as `role` or `isVerified` that it should never control.",
      ),
      code(
        "ts",
        "Global validation in main.ts",
        `
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);`,
      ),
    ),
    section(
      "observability",
      "Trace a request into its jobs",
      p(
        "Background work is invisible unless you make it visible. When a user says they never got an email, someone needs to get from their request to the job that should have sent it. Pass a request or correlation ID into every job, include it in every log line the worker writes, and record job failures with enough context to replay them.",
      ),
      ul(
        "Log the request ID, job ID, job name and attempt number on every worker log line.",
        "Alert on queue depth and on jobs that exhaust their retries, not just on API errors.",
        "Give exhausted jobs a dead-letter destination and a way to retry them after a fix.",
      ),
      note(
        "Trade-off",
        "Queues add infrastructure, failure modes and eventual consistency. A request that writes one row and returns does not need one. Reach for a queue when work is slow, depends on a third party, or can fail independently of what the user asked for.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Split every endpoint into what the user is waiting for and everything else.",
        "Run the slow, flaky or third-party work in workers, with retries and backoff.",
        "Make every job idempotent, because queues deliver at least once.",
        "Use a transactional outbox when losing an event is not acceptable.",
        "Carry a correlation ID from the request into every job and log line.",
      ),
      p(
        "Thin controllers also make endpoints easier to test and reason about, which is the subject of [API endpoints that stay small](/articles/how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test).",
      ),
    ),
  ],
};
