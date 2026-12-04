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

export const apiEndpoints: ArticleSource = {
  slug: "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
  title: "API Endpoints That Stay Small and Testable",
  subtitle:
    "If you cannot describe an endpoint in one sentence, it is doing too many jobs. Validation at the edge, thin handlers and explicit operations keep APIs predictable.",
  excerpt:
    "How to keep API endpoints small and testable: one job per route, validation at the edge, explicit state changes, consistent errors and per-object authorisation.",
  publishedAt: "2025-10-14",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Engineering Notes",
  noteType: "Engineering Notes",
  tags: ["API Design", "HTTP", "Testing", "Backend", "NestJS"],
  related: [
    "authorisation-bugs-that-hide-in-apis",
    "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
    "developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional",
  ],
  readMore: [
    ref("RFC 9110: HTTP Semantics", "https://www.rfc-editor.org/info/rfc9110/"),
    ref("RFC 9457: Problem Details for HTTP APIs", "https://www.rfc-editor.org/info/rfc9457/"),
    ref("Microsoft REST API Guidelines", "https://github.com/microsoft/api-guidelines"),
    ref("OpenAPI Specification", "https://spec.openapis.org/oas/latest.html"),
    ref("OWASP API Security Top 10 (2023)", "https://api-security.owasp.org/editions/2023/en/0x11-t10/"),
    ref("NestJS: Validation", "https://docs.nestjs.com/techniques/validation"),
  ],
  sections: [
    section(
      "one-sentence",
      "The one-sentence test",
      p(
        "Most of the APIs I have worked on, from NestJS and Laravel services at Code Raccoon to payment back ends behind mobile apps, started clean and grew messy in the same place: a handful of endpoints that accreted every new requirement because they were the quickest place to put it.",
      ),
      note(
        "Illustrative example",
        "`PATCH /orders/:id` starts as \"update an order\". A year later it validates input, recalculates tax, applies discount rules, writes an audit row, emails the customer, fires a webhook, and behaves differently depending on which fields are present. Its test file needs six mocks to check one branch, and nobody wants to touch it.",
      ),
      p(
        "The simplest diagnostic I know is to describe the endpoint in one sentence without the word \"and\". \"Cancel an order\" passes. \"Update an order and maybe cancel it and notify people\" fails. When the sentence fails, split the endpoint before the conditionals win.",
      ),
    ),
    section(
      "layers",
      "Give each layer one job",
      p(
        "Thin endpoints come from a consistent division of labour inside the API. The labels vary by framework, but the responsibilities do not.",
      ),
      diagram({
        label: "Responsibilities along a request",
        description:
          "A request passes through validation, then a thin controller, then a service that applies business rules, then a repository that persists data. Side effects such as email and webhooks are published as events after the change is saved. Each layer can be tested on its own.",
        mermaid: `
flowchart TB
    C["Client"] --> V["Validation: shape and types"]
    V --> H["Controller: map HTTP to a call"]
    H --> S["Service: rules and authorisation"]
    S --> R["Repository: persistence"]
    R --> D[("Database")]
    S --> E["Events: email, webhooks"]`,
        nodes: [
          "Validation checks the shape and types of the request before any code runs.",
          "The controller maps the HTTP request to one service call and maps the result back to HTTP.",
          "The service applies business rules and authorisation.",
          "The repository persists data to the database.",
          "The service publishes events for side effects such as email and webhooks.",
        ],
      }),
      ul(
        "Validation rejects malformed input before it reaches your code: required fields, types, ranges and unknown properties.",
        "The controller translates HTTP into a function call and back. It contains no business rules.",
        "The service owns rules: what transitions are allowed, who may perform them, what else must change.",
        "The repository owns persistence. Nothing above it writes SQL or ORM queries.",
        "Side effects are published as events and handled elsewhere, ideally in a background worker.",
      ),
    ),
    section(
      "explicit-operations",
      "Prefer explicit operations to generic updates",
      p(
        "Generic update endpoints are where complexity hides. A `PATCH` that accepts any field forces the server to work out what the client meant from which fields are present, and to check every combination. Explicit operations make intent part of the URL.",
      ),
      code(
        "http",
        "Illustrative example: intent in the route, not in the payload",
        `
# Ambiguous: the server must infer intent from the fields sent
PATCH /orders/42        { "status": "cancelled", "reason": "duplicate" }

# Explicit: one operation, one set of rules, one test file
POST  /orders/42/cancel { "reason": "duplicate" }
PATCH /orders/42        { "deliveryNote": "Leave at reception" }`,
      ),
      p(
        "Keep `PATCH` for plain field edits with no side effects, and model state changes such as cancel, approve, refund or ship as their own operations. Each one can then have its own permissions, validation and audit trail.",
      ),
      h("Respect HTTP semantics"),
      p(
        "RFC 9110 defines `GET`, `PUT` and `DELETE` as idempotent: repeating them has the same effect as doing them once. Clients, proxies and retry libraries rely on that. Never change state on a `GET`. When a `POST` creates something that must not be duplicated, such as a payment, accept an idempotency key so retries are safe.",
      ),
    ),
    section(
      "thin-handler",
      "What a thin handler looks like",
      code(
        "ts",
        "Illustrative example: a NestJS controller and service for one operation",
        `
@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post(":id/cancel")
  cancel(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: CancelOrderDto,
    @CurrentUser() user: User,
  ) {
    return this.orders.cancel(user, id, dto.reason);
  }
}

@Injectable()
export class OrdersService {
  async cancel(user: User, id: string, reason: string) {
    const order = await this.repo.findForCustomer(user.id, id); // scoped query
    if (!order) throw new NotFoundException();

    const cancelled = OrderRules.cancel(order, reason); // pure, unit-tested
    await this.repo.save(cancelled);
    await this.events.publish("order.cancelled", { orderId: id });
    return OrderResponse.from(cancelled); // explicit response shape
  }
}`,
      ),
      p(
        "Three details carry most of the value. The order is fetched with a query scoped to the current customer, so a user cannot cancel someone else's order by guessing an ID. The state transition is a pure function, so it can be tested exhaustively without a database. And the response is built from an explicit shape rather than returning the database entity, so internal fields never leak.",
      ),
    ),
    section(
      "errors",
      "Make errors as predictable as successes",
      p(
        "Clients handle errors far better when every endpoint reports them the same way. RFC 9457 Problem Details gives you a standard JSON shape with a type, title, status and detail, which you can extend with your own fields such as a stable error code.",
      ),
      code(
        "json",
        "A Problem Details response for a rejected transition",
        `
{
  "type": "https://api.example.com/problems/order-not-cancellable",
  "title": "Order cannot be cancelled",
  "status": 409,
  "detail": "Order 42 has already shipped.",
  "code": "ORDER_ALREADY_SHIPPED"
}`,
      ),
      ul(
        "400 or 422 for input that fails validation, with the fields that failed.",
        "401 when the caller is not authenticated, 403 when they are but may not do this.",
        "404 when the resource does not exist or the caller may not know it exists.",
        "409 when the request conflicts with the current state, as above.",
        "Never return a 200 with an error inside the body. Monitoring, caches and clients all read the status code.",
      ),
    ),
    section(
      "testing",
      "Test at the layer where the logic lives",
      p(
        "Once responsibilities are separated, tests become smaller and cheaper. Rules are pure functions with fast unit tests. Repositories get a handful of integration tests against a real database. Each endpoint gets a few HTTP-level tests that check wiring, validation, authorisation and the response shape, not every business rule again.",
      ),
      code(
        "ts",
        "Illustrative example: the rule tested without HTTP or a database",
        `
describe("OrderRules.cancel", () => {
  it("cancels a pending order", () => {
    const order = buildOrder({ status: "pending" });
    expect(OrderRules.cancel(order, "duplicate").status).toBe("cancelled");
  });

  it("refuses to cancel a shipped order", () => {
    const order = buildOrder({ status: "shipped" });
    expect(() => OrderRules.cancel(order, "duplicate")).toThrow(NotCancellable);
  });
});`,
      ),
    ),
    section(
      "security",
      "Security considerations",
      p(
        "Small endpoints are also easier to secure, because each one has a single, reviewable set of permissions. The OWASP API Security Top 10 is dominated by authorisation failures, and generic endpoints make them easy to introduce.",
      ),
      ul(
        "Check authorisation per object, not just per route. Scope queries by the caller's user or tenant.",
        "Allow-list the fields a client may set. Never bind a request body straight onto an entity.",
        "Return explicit response shapes, so internal fields such as roles, flags or hashes never leak.",
        "Put limits on page sizes, uploads and expensive queries.",
      ),
      p(
        "These are covered in depth in [authorisation bugs that hide in APIs](/articles/authorisation-bugs-that-hide-in-apis).",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "If an endpoint needs \"and\" to describe it, split it.",
        "Validate at the edge, keep controllers thin, and let services own rules.",
        "Model state changes as explicit operations with their own permissions.",
        "Use one error format everywhere, with honest status codes.",
        "Test rules as pure functions, and keep HTTP tests for wiring and access control.",
      ),
      note(
        "Trade-off",
        "More endpoints mean more surface to document and version. That cost is real but visible, and an OpenAPI document keeps it manageable. The cost of a few overloaded endpoints is hidden, and it grows with every feature.",
      ),
    ),
  ],
};
