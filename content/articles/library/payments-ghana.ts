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
} from '../authoring';

export const paymentsGhana: ArticleSource = {
  slug: 'developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional',
  title: 'Building Payment Flows for Ghanaian Users',
  subtitle:
    'Mobile money is asynchronous and networks drop mid-request. Explicit payment states, idempotency keys and reconciliation turn that into a flow users can trust.',
  excerpt:
    'How to design mobile money payment flows for unreliable networks: explicit states, idempotency keys, verified callbacks and reconciliation that users can trust.',
  publishedAt: '2026-01-21',
  updatedAt: '2026-12-04',
  ...AUTHOR,
  category: 'Product Notes',
  noteType: 'Product Notes',
  tags: ['Payments', 'Mobile Money', 'Idempotency', 'Reliability', 'Ghana'],
  related: [
    'how-to-build-offline-first-mobile-features-for-unstable-networks',
    'how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test',
    'authorisation-bugs-that-hide-in-apis',
  ],
  readMore: [
    ref(
      'RFC 9110: HTTP Semantics (idempotent methods)',
      'https://www.rfc-editor.org/info/rfc9110/',
    ),
    ref(
      'IETF draft: The Idempotency-Key HTTP Header Field',
      'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/',
    ),
    ref('Stripe API: Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'),
    ref('web.dev: The offline cookbook', 'https://web.dev/articles/offline-cookbook'),
    ref(
      'OWASP Logging Cheat Sheet',
      'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html',
    ),
  ],
  sections: [
    section(
      'payments-are-asynchronous',
      'A payment is a conversation, not a request',
      p(
        'Most of my fintech work has been in Ghana: a mobile payments app with banking API integration and USSD gateways at 8D Digital, web and mobile fintech products at Nsano, and the production Flutter app for Borga Money, where transaction reliability on unstable networks was part of the job. The lesson that carried across all of them is that a mobile money payment is not one HTTP call with one answer.',
      ),
      p(
        "A typical wallet collection has at least three parties and two channels. Your API asks the provider to collect. The provider prompts the customer on their handset, where they approve with a PIN. Some time later, seconds or minutes, the provider tells you the outcome through a callback. Meanwhile the customer's app is waiting on a mobile data connection that may drop, switch towers or time out.",
      ),
      diagram({
        label: 'Mobile money collection, end to end',
        description:
          "The app asks the API to charge. The API records the payment as pending and asks the provider to collect. The provider prompts the customer's handset, the customer approves with a PIN, and the provider sends the final status to the API by callback. The app learns the outcome by asking the API, not the provider.",
        mermaid: `
sequenceDiagram
    participant App
    participant API as Payments API
    participant Prov as Provider
    participant Phone as Handset
    App->>API: POST /payments + key
    API->>API: Save as pending
    API->>Prov: Request collection
    Prov-->>API: Accepted, reference
    API-->>App: 202 pending
    Prov->>Phone: Approval prompt
    Phone->>Prov: PIN
    Prov->>API: Callback, final status
    API->>API: Verify, record outcome
    App->>API: GET /payments/id
    API-->>App: succeeded`,
        nodes: [
          'The customer app sends POST /payments with an Idempotency-Key header.',
          'The payments API saves the payment as pending.',
          'The API asks the wallet provider to collect, and the provider accepts with a reference.',
          'The API answers the app with 202 and status pending.',
          "The provider prompts the customer's handset, and the customer enters their PIN.",
          'The provider sends a callback with the final status. The API verifies it and records succeeded or failed.',
          'The app asks the API for the payment and receives the final status.',
        ],
      }),
      p(
        'Every arrow in that diagram can fail independently. Design the flow around that fact and most of the support tickets never happen.',
      ),
    ),
    section(
      'the-ambiguous-timeout',
      'A timeout is not a failure',
      p(
        'The most expensive mistake in a payment flow is treating "I did not hear back" as "it did not happen". A request that times out on the client may have reached the server. A provider call that times out on the server may have reached the provider. The money may have moved.',
      ),
      note(
        'Illustrative example',
        'A customer taps Pay. The app shows a spinner for thirty seconds, gives up and shows a generic error. The customer tries again and approves a second prompt. Both collections succeed. Nothing in the code was wrong line by line. The design simply had no state for "we do not know yet", so the interface guessed, and it guessed wrong.',
      ),
      p(
        'The fix is not a longer timeout. It is a model in which unknown is a legitimate, visible state, and in which retrying is always safe.',
      ),
    ),
    section(
      'explicit-states',
      'Model the payment as a state machine',
      p(
        'Give every payment a small set of states and allow only the transitions that make sense. The states are product decisions as much as engineering ones, because each one needs words on the screen and an action for support.',
      ),
      diagram({
        label: 'Payment states',
        description:
          'A payment starts pending. It moves to processing when the provider accepts it, then to succeeded or failed when the outcome is known. A pending or processing payment with no outcome after its deadline becomes expired and goes to reconciliation, which settles it as succeeded or failed.',
        mermaid: `
stateDiagram-v2
    direction TB
    [*] --> Pending
    Pending --> Processing: accepted
    Pending --> Failed: rejected
    Processing --> Succeeded: outcome known
    Processing --> Failed: outcome known
    Pending --> Expired: deadline
    Processing --> Expired: deadline
    Expired --> Succeeded: reconciled
    Expired --> Failed: reconciled
    Succeeded --> [*]
    Failed --> [*]`,
        nodes: [
          'Pending: the payment is recorded and the provider has not accepted it yet.',
          'Processing: the provider accepted the request and the customer has been prompted.',
          'Succeeded or Failed: the outcome is known, from a callback or a status check.',
          'Expired: no outcome arrived before the deadline. Reconciliation later settles it as succeeded or failed.',
        ],
      }),
      ul(
        '`succeeded` and `failed` are terminal. A late callback must never move a payment out of them; it is logged and investigated instead.',
        '`expired` means "unknown after the deadline", not "failed". The customer sees that the payment is being checked, not that it failed.',
        'Every transition is written with the time, the source (callback, status check, support action) and the provider reference. That record is what support and finance reconcile against.',
      ),
      p(
        'Enforce the transitions in one place, in code, rather than with scattered `if` statements. A rule like "a terminal payment never changes" is easy to test when it lives in a single function.',
      ),
    ),
    section(
      'idempotency',
      'Make every retry safe with an idempotency key',
      p(
        'HTTP already distinguishes idempotent methods such as PUT and DELETE from POST (RFC 9110). Creating a payment is a POST, so idempotency has to be added deliberately. The common approach, used by large payment APIs and described in an IETF draft for an `Idempotency-Key` header, is for the client to generate a unique key per payment attempt and send it with every retry of that attempt.',
      ),
      p(
        'The server stores the key with a fingerprint of the request and the result. A retry with the same key and the same body returns the stored result instead of charging again. The same key with a different body is a client bug and is rejected.',
      ),
      code(
        'ts',
        'Illustrative example: idempotent payment creation',
        `
export async function createPayment(input: {
  idempotencyKey: string;
  customerId: string;
  amountMinor: number; // pesewas: never use floating point for money
  currency: "GHS";
}) {
  const fingerprint = hashRequest(input);

  return db.transaction(async (tx) => {
    // A unique index on (customer_id, idempotency_key) makes this race-safe.
    const existing = await tx.payments.findByKey(input.customerId, input.idempotencyKey);
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        throw new ConflictError("Idempotency key reused with a different request");
      }
      return existing; // the same answer as the first time
    }

    return tx.payments.insert({
      ...input,
      fingerprint,
      status: "pending",
      deadline: addMinutes(new Date(), 10),
    });
  });
}`,
      ),
      p(
        'Two details matter in practice. The key must be created when the customer starts the attempt and kept on the device until the attempt ends, so a retry after the app restarts still sends it. And the provider call happens after the payment row is committed, so a crash between the two leaves a pending payment that reconciliation can find, never a charge with no record.',
      ),
    ),
    section(
      'callbacks-and-reconciliation',
      'Trust callbacks only after checking them, and reconcile anyway',
      p(
        'Provider callbacks are the fastest way to learn an outcome, but they arrive late, out of order, more than once, or not at all. Treat them as messages to verify, not commands to obey.',
      ),
      h('Handling a callback'),
      ul(
        'Verify that it came from the provider, using whatever the provider offers: a signature over the body, a shared secret, mutual TLS or an IP allowlist. Reject anything that fails before touching the database.',
        "Look the payment up by the provider's reference and apply the state machine. A callback for a terminal payment is acknowledged and logged, never applied.",
        'Make processing idempotent. Providers retry callbacks they think failed, so the second delivery must be a no-op.',
        'Acknowledge quickly and do slow work, such as receipts and notifications, in the background.',
      ),
      h('Reconciliation'),
      p(
        "Run a scheduled job that finds payments past their deadline and asks the provider for their status directly. That job is what turns `expired` into a final answer, and it is the safety net for every callback that never arrived. Finance teams also need a daily comparison of your records against the provider's settlement report; differences there are the earliest sign of a bug in the flow.",
      ),
    ),
    section(
      'slow-networks',
      'Design the screens for the network you have',
      p(
        'At Nsano I built progressive web apps for low-bandwidth connections, and my record from that work notes a 35% page load speed improvement. The general rule holds for any payment screen: the customer should be able to tell what is happening without a fast connection.',
      ),
      ul(
        'Show the state, not a spinner. "Approve the prompt on your phone", "Checking with your wallet provider" and "Payment received" each tell the customer what to do next.',
        'Keep the status payload tiny and poll it with backoff, or push it when a connection is open. A few hundred bytes survive a weak connection; a full page reload does not.',
        'Never block the confirmation screen on third-party scripts, large images or analytics.',
        'Make "I was charged but the app says otherwise" a supported path with a reference the customer can quote to support.',
      ),
      code(
        'json',
        'Illustrative example: the status a screen needs, and no more',
        `
{
  "id": "pay_01HZX4",
  "status": "processing",
  "amountMinor": 12000,
  "currency": "GHS",
  "providerReference": "MM240611.1532.A71",
  "updatedAt": "2026-06-11T15:32:08Z"
}`,
      ),
    ),
    section(
      'security',
      'Security considerations',
      ul(
        "The amount, currency and payee come from the server's own records, never from the client's request body or the callback alone.",
        'Callback endpoints are public by necessity. Verify them, rate-limit them and keep them separate from customer-facing routes.',
        'Log the payment ID, state transitions and provider reference. Do not log PINs, full card or wallet numbers, or tokens; mask phone numbers. The OWASP Logging Cheat Sheet is a good checklist.',
        "Support tools that can change a payment's state are privileged functions. Require a reason, record who acted, and keep them out of the customer API. The article on [authorisation bugs in APIs](/articles/authorisation-bugs-that-hide-in-apis) covers why.",
      ),
    ),
    section(
      'takeaways',
      'Takeaways',
      ul(
        'Treat a timeout as unknown, and give unknown its own state and its own words on screen.',
        'Put an idempotency key on every attempt to create a payment, and keep it on the device until the attempt ends.',
        'Verify callbacks, apply them through one state machine, and reconcile on a schedule anyway.',
        'Keep status responses small enough to survive the networks your customers actually use.',
      ),
      p(
        'None of this is specific to Ghana, but Ghanaian payment rails make it impossible to ignore. A flow that is honest about uncertainty is one customers keep using. For the device side of the same problem, see [offline-first mobile features](/articles/how-to-build-offline-first-mobile-features-for-unstable-networks).',
      ),
    ),
  ],
};
