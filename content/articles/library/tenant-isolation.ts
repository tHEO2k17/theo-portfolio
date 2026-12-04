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

export const tenantIsolation: ArticleSource = {
  slug: "tenant-isolation-in-multi-tenant-saas",
  title: "Tenant Isolation in Multi-Tenant SaaS",
  subtitle:
    "In a shared database, one missing filter can show a customer another customer's data. Choose a tenancy model deliberately, scope every query, and let the database enforce isolation as a second line.",
  excerpt:
    "How to isolate tenants in multi-tenant SaaS: choosing a tenancy model, resolving the tenant safely, PostgreSQL row-level security, and caches, files and jobs.",
  publishedAt: "2026-12-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Architecture Notes",
  noteType: "Architecture Notes",
  tags: ["Multi-Tenancy", "SaaS", "PostgreSQL", "Row-Level Security", "Security"],
  related: [
    "authorisation-bugs-that-hide-in-apis",
    "how-to-refactor-a-monolith-into-clearer-modules-without-breaking-everything",
    "threat-modelling-a-web-application-before-it-ships",
  ],
  readMore: [
    ref("Microsoft Learn: Architect multitenant solutions on Azure", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/overview"),
    ref("Microsoft Learn: Tenancy models for a multitenant solution", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models"),
    ref("Microsoft Learn: Noisy Neighbor antipattern", "https://learn.microsoft.com/en-us/azure/architecture/antipatterns/noisy-neighbor/noisy-neighbor"),
    ref("PostgreSQL: Row Security Policies", "https://www.postgresql.org/docs/current/ddl-rowsecurity.html"),
    ref("OWASP API1:2023 Broken Object Level Authorization", "https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/"),
    ref("OWASP Authorization Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"),
  ],
  sections: [
    section(
      "one-missing-filter",
      "One missing filter away from a data breach",
      p(
        "Multi-tenant SaaS products serve many customer organisations, or tenants, from shared infrastructure. Sharing is what makes them economical, and it is also the source of their most serious failure mode: one tenant seeing or changing another tenant's data. In a shared database, that can be a single query that forgot its `WHERE tenant_id = ...` clause.",
      ),
      p(
        "Multi-tenant SaaS is part of my current client work. This article does not describe that system; it sets out the general design choices and controls, with illustrative examples, drawing on Microsoft's architecture guidance for multitenant solutions and PostgreSQL's documentation.",
      ),
    ),
    section(
      "models",
      "Choose a tenancy model deliberately",
      p(
        "There is a spectrum of models, and Microsoft's guidance on tenancy models describes the trade-offs in detail. In simplified form:",
      ),
      ul(
        "Shared everything: all tenants share the application and the database tables, separated by a tenant ID column. Cheapest to run and simplest to operate at scale, with the weakest isolation by default.",
        "Schema or database per tenant: tenants share the application but have their own schema or database. Stronger isolation and easier per-tenant backup and deletion, at the cost of more migrations and operational overhead as tenant numbers grow.",
        "Deployment per tenant: each tenant gets its own stack. Strongest isolation, suitable for a few large or regulated customers, and the most expensive to run.",
        "Hybrid: most tenants share, while premium or regulated tenants get dedicated resources.",
      ),
      p(
        "Most early-stage B2B products start with shared everything, which is reasonable. The rest of this article focuses on that model, because it is where isolation depends most on getting the details right.",
      ),
    ),
    section(
      "resolve",
      "Resolve the tenant from identity, not from the request",
      p(
        "Every request must be bound to exactly one tenant before any data is touched, and that binding must come from something the client cannot forge. A tenant ID in a header, query parameter or request body is attacker-controlled. Derive the tenant from the authenticated user's membership, and if a user can belong to several tenants, check that the tenant they selected is one they belong to.",
      ),
      diagram({
        label: "Binding a request to a tenant",
        description:
          "The API authenticates the request, then looks up the user's membership to resolve which tenant they are acting for. It opens a database transaction and sets the tenant for that transaction only. Every query in the transaction is filtered by row-level security policies, so rows from other tenants are never returned. The setting ends with the transaction.",
        mermaid: `
sequenceDiagram
    participant C as Client
    participant API
    participant DB as PostgreSQL
    C->>API: Request + session
    API->>API: Authenticate user
    API->>API: Resolve tenant from membership
    API->>DB: BEGIN
    API->>DB: set_config(app.tenant_id, local)
    API->>DB: SELECT ... (RLS filters rows)
    DB-->>API: This tenant's rows only
    API->>DB: COMMIT (setting cleared)
    API-->>C: Response`,
        nodes: [
          "The client sends a request with its session.",
          "The API authenticates the user and resolves the tenant from the user's membership, not from the request.",
          "The API begins a transaction and sets the tenant ID for that transaction only.",
          "Queries run, and row-level security policies filter out other tenants' rows.",
          "The transaction commits and the tenant setting is cleared.",
          "The API responds.",
        ],
      }),
    ),
    section(
      "app-scoping",
      "First line: scope every query in the application",
      p(
        "The application should always include the tenant in its queries. Make that the default path rather than something each developer remembers: a repository base class, a query helper or an ORM extension that adds the tenant filter automatically, so writing an unscoped query takes deliberate effort.",
      ),
      code(
        "ts",
        "Illustrative example: repositories that cannot forget the tenant",
        `
export class TenantScopedRepository<T> {
  constructor(
    private readonly table: string, // a constant from code, never user input
    private readonly tenantId: string, // from the resolved request context
  ) {}

  findById(client: PoolClient, id: string) {
    return client.query<T>(
      \`SELECT * FROM \${this.table} WHERE id = $1 AND tenant_id = $2\`,
      [id, this.tenantId],
    );
  }
}`,
      ),
      p(
        "This is the same object-level authorisation discussed in [authorisation bugs that hide in APIs](/articles/authorisation-bugs-that-hide-in-apis), applied at the tenant level. It is necessary, but it relies on every code path using the helper. The database can provide a second line that does not.",
      ),
    ),
    section(
      "rls",
      "Second line: row-level security in PostgreSQL",
      p(
        "PostgreSQL row security policies restrict which rows a query can see or modify, based on an expression evaluated for every row. With a policy that compares each row's tenant ID with a per-transaction setting, a query that forgets its tenant filter returns only the current tenant's rows instead of everyone's.",
      ),
      code(
        "sql",
        "Illustrative example: a tenant isolation policy",
        `
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
-- Apply policies to the table owner too.
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);

-- The application connects as a role that is not a superuser
-- and does not have BYPASSRLS.
CREATE ROLE app_user LOGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON invoices TO app_user;`,
      ),
      code(
        "ts",
        "Illustrative example: setting the tenant for one transaction with node-postgres",
        `
export async function withTenant<T>(
  tenantId: string,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // true = local to this transaction, so a pooled connection
    // never carries one tenant's setting into the next request
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}`,
      ),
      h("Details that decide whether it works"),
      ul(
        "The `USING` clause filters rows that are read, updated or deleted. The `WITH CHECK` clause stops a tenant writing rows that belong to another tenant.",
        "Superusers and roles with `BYPASSRLS` ignore policies, and table owners do too unless `FORCE ROW LEVEL SECURITY` is set. Run the application as a dedicated, unprivileged role.",
        "Set the tenant with `set_config(..., true)` inside a transaction. A session-level setting on a pooled connection can leak into the next request that reuses it.",
        "If the setting is missing, the comparison fails closed: no rows match, or the cast to `uuid` raises an error. Test that behaviour explicitly.",
        "Add an index that starts with `tenant_id` on large tables, since every query now filters by it.",
        "Migrations and cross-tenant administrative jobs need a separate, audited role, not a way to switch the policy off.",
      ),
    ),
    section(
      "beyond-the-database",
      "Isolation does not stop at the database",
      p(
        "Tenant data leaks through every shared component, not only tables. Review each one:",
      ),
      ul(
        "Caches: include the tenant ID in every cache key. A key such as `dashboard:summary` shared across tenants is a data leak.",
        "File storage: store objects under a tenant prefix, keep buckets private, and serve files through short-lived signed URLs issued after an authorisation check.",
        "Background jobs: carry the tenant ID in the job payload and re-establish the tenant context in the worker before touching data.",
        "Search indexes and analytics: filter by tenant at query time, or use separate indexes for tenants with strict requirements.",
        "Logs and errors: include the tenant ID for diagnosis, and make sure error messages never include another tenant's data.",
        "Exports and deletion: be able to export or delete everything belonging to one tenant, which is much easier if every table carries the tenant ID.",
      ),
    ),
    section(
      "noisy-neighbours",
      "Performance isolation: noisy neighbours",
      p(
        "Isolation is also about performance. In a shared system, one tenant running a heavy import or a runaway integration can slow everyone else down. Microsoft's guidance describes this as the noisy neighbour antipattern.",
      ),
      ul(
        "Rate-limit and set quotas per tenant, not only per user or IP address.",
        "Make queues fair between tenants, so one tenant's backlog cannot delay everyone's jobs.",
        "Record metrics per tenant, so you can see who is consuming capacity.",
        "Move tenants with very different load profiles to dedicated resources when the data shows it is needed.",
      ),
    ),
    section(
      "testing",
      "Test isolation like a feature",
      p(
        "Isolation failures are invisible in tests that use one tenant. Create at least two tenants in every integration test suite, and assert that each sensitive operation refuses the other tenant's data. Test the database policies directly as well: connect as the application role, set one tenant, and check that queries without a tenant filter still return only that tenant's rows.",
      ),
      note(
        "Trade-off",
        "Row-level security adds a little query overhead, makes some debugging less obvious because rows silently disappear, and requires discipline with roles and connection handling. For a shared-database SaaS product, that cost is small compared with a cross-tenant data exposure. If the policies become complex or performance-critical, that is often a sign that some tenants need a different tenancy model.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Choose a tenancy model on purpose, and know which isolation guarantees it gives you.",
        "Resolve the tenant from authenticated membership, never from a client-supplied value.",
        "Scope every query in the application through helpers that make the tenant filter the default.",
        "Add PostgreSQL row-level security as a second line, with an unprivileged role and transaction-local settings.",
        "Extend isolation to caches, files, jobs, search and logs.",
        "Protect tenants from each other's load, and test isolation with at least two tenants.",
      ),
    ),
  ],
};
