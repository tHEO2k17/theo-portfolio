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

export const apiAuthorisation: ArticleSource = {
  slug: "authorisation-bugs-that-hide-in-apis",
  title: "Authorisation Bugs That Hide in APIs",
  subtitle:
    "Signed in is not the same as allowed. Object, property and function-level authorisation failures dominate API security risks, and they are invisible to tests that only use one user.",
  excerpt:
    "How to prevent the API authorisation bugs OWASP ranks highest: object checks, field allow-lists, function-level rules, strict JWTs and cross-user tests.",
  publishedAt: "2026-12-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Security Notes",
  noteType: "Security Notes",
  tags: ["API Security", "Authorisation", "OWASP", "JWT", "Testing"],
  related: [
    "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
    "tenant-isolation-in-multi-tenant-saas",
    "threat-modelling-a-web-application-before-it-ships",
  ],
  readMore: [
    ref("OWASP API Security Top 10 (2023)", "https://api-security.owasp.org/editions/2023/en/0x11-t10/"),
    ref("OWASP API1:2023 Broken Object Level Authorization", "https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/"),
    ref("OWASP API3:2023 Broken Object Property Level Authorization", "https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/"),
    ref("OWASP API5:2023 Broken Function Level Authorization", "https://api-security.owasp.org/editions/2023/en/0xa5-broken-function-level-authorization/"),
    ref("OWASP Authorization Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"),
    ref("OWASP Mass Assignment Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html"),
    ref("RFC 8725: JSON Web Token Best Current Practices", "https://www.rfc-editor.org/info/rfc8725/"),
    ref("RFC 7519: JSON Web Token (JWT)", "https://www.rfc-editor.org/info/rfc7519/"),
  ],
  sections: [
    section(
      "signed-in-is-not-allowed",
      "Signed in is not the same as allowed",
      p(
        "Authentication answers \"who is calling?\". Authorisation answers \"may this caller do this, to this object, with these fields?\". Most frameworks make the first easy: add a guard or middleware and every route requires a valid session or token. The second has to be written, endpoint by endpoint, and that is where APIs break.",
      ),
      p(
        "The OWASP API Security Top 10 for 2023 puts authorisation failures in three of its top five places: broken object level authorisation (API1), broken object property level authorisation (API3) and broken function level authorisation (API5). They share a property that makes them persistent: an API with these bugs works perfectly in every demo and every test that uses a single user. They only appear when one user asks for another user's data.",
      ),
      p(
        "I have worked on APIs and apps that handle money and personal data, including fintech products at Nsano where JWTs were part of the stack, and application security is now my focus. The examples here are illustrative and written in TypeScript, but the patterns apply in any stack.",
      ),
    ),
    section(
      "layers",
      "Four checks on every request",
      diagram({
        label: "Authentication and three levels of authorisation",
        description:
          "A request is first authenticated. Then function-level authorisation checks whether this role may call this operation at all. Object-level authorisation checks whether this caller may act on this specific record. Property-level authorisation decides which fields the caller may write in the request and read in the response. Any failure ends the request.",
        mermaid: `
flowchart TB
    R["Request"] --> A{"Authenticated?"}
    A -- "No" --> X1["401"]
    A -- "Yes" --> F{"Role may call this operation?"}
    F -- "No" --> X2["403"]
    F -- "Yes" --> O{"May act on this record?"}
    O -- "No" --> X3["404"]
    O -- "Yes" --> P["Allow-listed fields in and out"]
    P --> H["Handle request"]`,
        nodes: [
          "Authentication: is the caller who they claim to be? If not, 401.",
          "Function level: may this caller's role use this operation at all? If not, 403.",
          "Object level: may this caller act on this specific record? If not, 404, so the record's existence is not revealed.",
          "Property level: only allow-listed fields are accepted in the request and returned in the response.",
          "Then the request is handled.",
        ],
      }),
      p(
        "Returning 404 rather than 403 for records the caller may not see is a common choice, because it avoids confirming that the record exists. Whichever you choose, be consistent.",
      ),
    ),
    section(
      "bola",
      "Object level: the ID in the URL is attacker-controlled",
      p(
        "Broken object level authorisation, often called IDOR, happens when an endpoint takes an object ID from the request and loads that object without checking that the caller may access it. Changing `/invoices/1041` to `/invoices/1042` should never show someone else's invoice, but in a vulnerable API it does. Random IDs such as UUIDs make guessing harder; they do not fix the bug, because IDs leak through URLs, logs, emails and shared links.",
      ),
      code(
        "ts",
        "Illustrative example: the vulnerable lookup and the scoped one",
        `
// Vulnerable: any signed-in user can read any invoice by ID
async getInvoice(user: User, id: string) {
  return this.db.invoice.findUnique({ where: { id } });
}

// Fixed: the query itself is scoped to the caller's organisation
async getInvoice(user: User, id: string) {
  const invoice = await this.db.invoice.findFirst({
    where: { id, organisationId: user.organisationId },
  });
  if (!invoice) throw new NotFoundException();
  return invoice;
}`,
      ),
      p(
        "Scoping the query is better than loading the object and comparing owners afterwards, because the unscoped object never enters your code, and a forgotten comparison cannot leak it. In multi-tenant systems, the database can enforce this scoping as a second layer, which is the subject of [tenant isolation in multi-tenant SaaS](/articles/tenant-isolation-in-multi-tenant-saas).",
      ),
    ),
    section(
      "bopla",
      "Property level: mass assignment and over-sharing",
      p(
        "API3 combines two problems that both come from treating database entities as API payloads. On the way in, mass assignment lets a client set fields it should not control, such as `role`, `isVerified` or `creditLimit`, by adding them to a request body that is bound directly onto an entity. On the way out, excessive data exposure returns fields the client should not see, such as password hashes, internal notes or other users' contact details, because the whole entity was serialised.",
      ),
      code(
        "ts",
        "Illustrative example: explicit input and output shapes",
        `
// Input: only these fields can be set by a user editing their profile
export class UpdateProfileDto {
  @IsString() @MaxLength(80) displayName!: string;
  @IsOptional() @IsPhoneNumber() phone?: string;
}

// Output: only these fields leave the API
export class ProfileResponse {
  static from(user: UserEntity) {
    return {
      id: user.id,
      displayName: user.displayName,
      phone: maskPhone(user.phone),
    };
  }
}

// With ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
// a body containing { "role": "admin" } is rejected before the handler runs.`,
      ),
      p(
        "Hiding a field in the frontend is not protection. The response is visible in any browser's developer tools, and the request can be replayed with any body. Decide at the API which fields each role may read and write.",
      ),
    ),
    section(
      "bfla",
      "Function level: admin routes in the public API",
      p(
        "Broken function level authorisation is when a caller can use an operation intended for a different role, such as an ordinary user calling an admin endpoint to change someone's permissions or approve a refund. It usually happens when admin functions live in the same API as user functions and the role check is applied inconsistently, or when the check lives only in the frontend that hides the button.",
      ),
      code(
        "ts",
        "Illustrative example: one policy function, used by the handler and tested on its own",
        `
export const RefundPolicy = {
  canApprove(user: User, refund: Refund): boolean {
    return (
      user.organisationId === refund.organisationId &&
      user.roles.includes("finance_approver") &&
      refund.requestedBy !== user.id && // no approving your own refund
      refund.status === "pending"
    );
  },
};

@Post(":id/approve")
async approve(@CurrentUser() user: User, @Param("id") id: string) {
  const refund = await this.refunds.findForOrg(user.organisationId, id);
  if (!refund) throw new NotFoundException();
  if (!RefundPolicy.canApprove(user, refund)) throw new ForbiddenException();
  return RefundResponse.from(await this.refunds.approve(refund, user));
}`,
      ),
      ul(
        "Deny by default. A new route should require an explicit decision about who can call it.",
        "Keep authorisation rules in named policy functions, not scattered inline `if` statements.",
        "Separate admin and internal operations into their own routes or service, with their own guard.",
        "Log authorisation failures. A user hitting many 403s or 404s on IDs they do not own is a signal worth seeing.",
      ),
    ),
    section(
      "tokens",
      "Validate tokens properly before trusting their claims",
      p(
        "Authorisation decisions are only as good as the identity they start from. When APIs use JSON Web Tokens, a surprising number of problems come from validating them loosely. RFC 8725 collects the current best practices; the essentials are to pin the algorithms you accept, verify the signature with the right key, and check the issuer, audience and expiry.",
      ),
      code(
        "ts",
        "Illustrative example: strict JWT verification with jose",
        `
import { createRemoteJWKSet, jwtVerify } from "jose";

const jwks = createRemoteJWKSet(
  new URL("https://auth.example.com/.well-known/jwks.json"),
);

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, jwks, {
    issuer: "https://auth.example.com/",
    audience: "invoices-api",
    algorithms: ["RS256"], // never accept "none" or unexpected algorithms
  });
  return payload; // exp and nbf are checked by jwtVerify
}`,
      ),
      ul(
        "Never decode a token and trust its claims without verifying the signature.",
        "Keep access tokens short-lived, and make refresh and revocation part of the design.",
        "Do not put sensitive data in a JWT payload. It is encoded, not encrypted.",
        "Treat role claims as inputs to your policy, not as the policy. Object-level checks still apply.",
      ),
    ),
    section(
      "testing",
      "Test with more than one user",
      p(
        "Authorisation bugs survive because ordinary tests use one user who owns all the data. The fix is to make cross-user and cross-role tests routine. A small matrix of actors and operations, run against every sensitive endpoint, catches most regressions.",
      ),
      code(
        "ts",
        "Illustrative example: an authorisation matrix in an API test",
        `
const cases = [
  { actor: "owner",          status: 200 },
  { actor: "sameOrgViewer",  status: 200 },
  { actor: "otherOrgAdmin",  status: 404 }, // different tenant: must not see it
  { actor: "anonymous",      status: 401 },
] as const;

describe("GET /invoices/:id", () => {
  it.each(cases)("$actor gets $status", async ({ actor, status }) => {
    const invoice = await fixtures.invoiceOwnedBy("owner");
    const res = await api.as(actor).get(\`/invoices/\${invoice.id}\`);
    expect(res.status).toBe(status);
  });
});`,
      ),
      h("Review checklist"),
      ul(
        "Does every query that loads a record by ID include the caller's tenant or owner?",
        "Are request bodies bound to explicit DTOs with an allow-list of fields?",
        "Are responses built from explicit shapes rather than serialised entities?",
        "Does every route declare who may call it, and is the default to deny?",
        "Do tests include a user from another tenant and a user with a lower role?",
      ),
      note(
        "Trade-off",
        "Explicit DTOs, policy functions and authorisation matrices add code that feels repetitive. That repetition is the point: each endpoint's access rules are visible, reviewable and tested. Shared helpers and decorators can reduce the boilerplate, as long as the decision for each route remains explicit.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Authentication is one check; authorisation is three: function, object and property.",
        "Scope queries by owner or tenant instead of loading first and checking later.",
        "Allow-list fields in and out, and never bind requests directly onto entities.",
        "Centralise rules in policy functions, deny by default and log failures.",
        "Verify JWTs strictly, following RFC 8725.",
        "Test every sensitive endpoint with users who should be refused.",
      ),
    ),
  ],
};
