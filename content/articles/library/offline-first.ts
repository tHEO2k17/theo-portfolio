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

export const offlineFirst: ArticleSource = {
  slug: "how-to-build-offline-first-mobile-features-for-unstable-networks",
  title: "Offline-First Mobile Features for Bad Networks",
  subtitle:
    "Users forgive slow. They do not forgive silent loss. Save locally first, queue writes with stable IDs, sync in the background and show every record's state honestly.",
  excerpt:
    "How to build offline-first mobile features: a local source of truth, an outbox of writes with stable IDs, background sync with retries and honest sync states.",
  publishedAt: "2025-08-27",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Product Notes",
  noteType: "Product Notes",
  tags: ["Offline First", "Mobile", "Flutter", "Sync", "Reliability"],
  related: [
    "developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional",
    "structuring-large-flutter-applications-using-clean-architecture",
    "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
  ],
  readMore: [
    ref("Flutter: Offline-first support", "https://docs.flutter.dev/app-architecture/design-patterns/offline-first"),
    ref("Android Developers: Build an offline-first app", "https://developer.android.com/topic/architecture/data-layer/offline-first"),
    ref("web.dev: The offline cookbook", "https://web.dev/articles/offline-cookbook"),
    ref("IETF draft: The Idempotency-Key HTTP Header Field", "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/"),
    ref("OWASP Secrets Management Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"),
  ],
  sections: [
    section(
      "silent-loss",
      "The worst outcome is silent loss",
      p(
        "Two kinds of work shaped how I think about connectivity. One was transaction reliability in the production Flutter app at Borga Money, where requests had to survive unstable mobile networks. The other was building Flutter apps for field operations as a consultant on [Grundfos's Flow platform](/work/grundfos-flow), used by technicians who do not get to choose where the signal is good. The detailed designs of those apps are not mine to publish; the patterns below are general, and the code is illustrative.",
      ),
      note(
        "Illustrative example",
        "A technician fills in a long inspection form and taps Save. The form clears immediately, as designed. The request goes out on a weak connection and never comes back. There is no error, no record on the server and no copy on the device. The technician assumes it was saved, and finds out a week later that it was not.",
      ),
      p(
        "Every offline-first design decision follows from one rule: once the user has done something, the app must never lose it, and must always be honest about whether it has reached the server.",
      ),
    ),
    section(
      "local-source-of-truth",
      "Make the local database the source of truth for the screen",
      p(
        "In an online-only app, the screen shows what the server returned. In an offline-first app, the screen shows what is in the local database, and a separate sync process keeps that database and the server in step. Both Flutter's and Android's architecture guides describe this shape: the repository reads from local storage and treats the network as a way to update it.",
      ),
      diagram({
        label: "Saving a record offline-first",
        description:
          "The screen saves the record to the local database and adds an outbox entry in one transaction, then immediately shows it as pending. Later, the sync worker sends the outbox entry to the API with the record's ID as an idempotency key. When the API confirms, the worker marks the record as synced and removes the outbox entry.",
        mermaid: `
sequenceDiagram
    participant UI as Screen
    participant DB as Local DB
    participant Sync
    participant API
    UI->>DB: Save record + outbox
    DB-->>UI: Show as pending
    Note over Sync,API: Later, when online
    Sync->>DB: Read oldest entry
    Sync->>API: POST, ID as key
    API-->>Sync: 201, or 200 if known
    Sync->>DB: Mark synced
    DB-->>UI: Show as synced`,
        nodes: [
          "The screen saves the record and an outbox entry to the local database in one transaction.",
          "The screen immediately shows the record as pending.",
          "Later, when a connection works, the sync worker reads the oldest outbox entry.",
          "It sends the record to the API with the record's ID as an idempotency key.",
          "The API answers 201, or 200 if it already has the record.",
          "The worker marks the record as synced and removes the outbox entry, and the screen updates.",
        ],
      }),
      p(
        "The user's action completes the moment the local write succeeds, which is fast and works with no network at all. Everything after that is the app's problem, not the user's.",
      ),
    ),
    section(
      "outbox",
      "Queue writes in an outbox with stable IDs",
      p(
        "The outbox is a local table of operations waiting to be sent. Two details make it reliable. The record and its outbox entry are written in the same local transaction, so one never exists without the other. And each record gets a client-generated ID, such as a UUID, when it is created. That ID travels with every retry and lets the server recognise a duplicate.",
      ),
      code(
        "dart",
        "Illustrative example: saving a report and its outbox entry together",
        `
Future<void> saveReport(FieldReport report) async {
  await db.transaction((txn) async {
    await txn.insert('reports', report.toRow(syncStatus: 'pending'));
    await txn.insert('outbox', {
      'id': report.id, // client-generated UUID, also the idempotency key
      'operation': 'create_report',
      'payload': jsonEncode(report.toJson()),
      'attempts': 0,
      'created_at': DateTime.now().toUtc().toIso8601String(),
    });
  });
}`,
      ),
      h("Draining the outbox"),
      p(
        "A sync worker sends entries in order, oldest first. It distinguishes errors that are worth retrying, such as timeouts and 5xx responses, from errors that never will succeed, such as a validation failure. Retryable errors stop the loop and wait for the next attempt with backoff. Permanent errors mark the record as failed so the user can see and fix it.",
      ),
      code(
        "dart",
        "Illustrative example: a sync loop that keeps order and backs off",
        `
Future<void> drainOutbox() async {
  final entries = await db.query('outbox', orderBy: 'created_at', limit: 20);

  for (final entry in entries) {
    final id = entry['id'] as String;
    try {
      await api.send(
        entry['operation'] as String,
        entry['payload'] as String,
        idempotencyKey: id,
      );
      await db.transaction((txn) async {
        await txn.delete('outbox', where: 'id = ?', whereArgs: [id]);
        await txn.update('reports', {'sync_status': 'synced'},
            where: 'id = ?', whereArgs: [id]);
      });
    } on RetryableSyncError {
      await db.rawUpdate(
          'UPDATE outbox SET attempts = attempts + 1 WHERE id = ?', [id]);
      return; // stop here; try again later with backoff
    } on PermanentSyncError {
      await db.update('reports', {'sync_status': 'failed'},
          where: 'id = ?', whereArgs: [id]);
      await db.delete('outbox', where: 'id = ?', whereArgs: [id]);
    }
  }
}`,
      ),
      p(
        "On the server, the matching rule is simple: creating a record with an ID that already exists returns the existing record instead of failing or duplicating it. The [payments article](/articles/developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional) shows the same idempotency pattern for money.",
      ),
    ),
    section(
      "honest-states",
      "Show every record's sync state",
      p(
        "Users can work comfortably offline if they can see what has and has not reached the server. Give every synced record a visible state and design the words for each.",
      ),
      diagram({
        label: "Sync states for one record",
        description:
          "A new record is pending. When the worker sends it, it is syncing. Success makes it synced. A retryable error returns it to pending for a later attempt. A permanent error marks it failed, and the user can edit and retry, which makes it pending again.",
        mermaid: `
stateDiagram-v2
    direction TB
    [*] --> Pending
    Pending --> Syncing: worker sends
    Syncing --> Synced: server confirms
    Syncing --> Pending: retryable error
    Syncing --> Failed: permanent error
    Failed --> Pending: user edits and retries
    Synced --> [*]`,
        nodes: [
          "Pending: saved on the device, waiting to be sent.",
          "Syncing: the worker is sending it now.",
          "Synced: the server confirmed it.",
          "A retryable error, such as a timeout, returns it to pending.",
          "Failed: a permanent error, such as invalid data. The user can edit and retry, which makes it pending again.",
        ],
      }),
      ul(
        "Pending: a small icon and \"Saved on this device\". Not an error, and not a spinner.",
        "Failed: a clear message with what to fix, and the record still on the device.",
        "A count of unsynced items somewhere persistent, so nobody logs out or uninstalls with work stranded.",
      ),
    ),
    section(
      "connectivity",
      "Do not trust the connectivity flag",
      p(
        "Platform connectivity APIs report whether the device has a network interface, not whether the internet is reachable. A phone can show full Wi-Fi bars behind a captive portal, or a mobile data connection that times out on every request. Use connectivity changes only as a hint to try syncing sooner. The real test is whether a request succeeds.",
      ),
      ul(
        "Trigger a sync on app start, when the app returns to the foreground, after each local write and when connectivity changes.",
        "Use exponential backoff with jitter between failed attempts.",
        "For background sync while the app is closed, use the platform schedulers, such as WorkManager on Android and background tasks on iOS, and accept that the operating system decides when they run.",
      ),
    ),
    section(
      "conflicts",
      "Decide how conflicts resolve before they happen",
      p(
        "If a record can be edited on more than one device, or on a device and the server, the same record can change in two places while offline. There is no universal answer, only a choice to make per type of data:",
      ),
      ul(
        "Append-only records, such as inspection reports or readings, avoid conflicts entirely. Prefer this shape wherever the domain allows it.",
        "Server wins: the server's version is authoritative and local edits to stale data are rejected with a clear message.",
        "Last write wins: simple, but silently discards one edit. Acceptable only for low-value fields.",
        "Field-level merge: combine edits to different fields, and ask the user only when the same field changed in both places.",
      ),
      note(
        "Trade-off",
        "Offline-first is a significant amount of work: a local schema, migrations, a sync engine and new failure states. Not every feature needs it. Reading reference data offline is cheap and valuable. Full offline editing with conflict resolution is expensive. Start with protecting user input, and add offline reads and edits where the product actually needs them.",
      ),
    ),
    section(
      "security",
      "Security considerations",
      ul(
        "Data stored on the device can be read if the device is lost or compromised. Store only what offline work needs, and encrypt sensitive local data.",
        "Keep tokens in platform secure storage (Keychain on iOS, Keystore-backed storage on Android), not in the local database or preferences.",
        "Tokens expire while devices are offline. The sync worker must refresh them, and the outbox must survive a forced sign-in.",
        "On sign-out, decide explicitly what happens to unsynced work: sync first, warn the user, or wipe. Never leave one user's data available to the next.",
        "The server must validate and authorise every synced write as if it were a fresh request. A queued write is not trusted because it came from the app.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Write to the local database first, and let the screen read from it.",
        "Put every write in an outbox, in the same transaction, with a client-generated ID.",
        "Sync in order with backoff, separating retryable errors from permanent ones.",
        "Make the server treat repeated IDs as the same record.",
        "Show pending, synced and failed states in words the user understands.",
        "Choose a conflict strategy per type of data, and prefer append-only designs.",
      ),
      p(
        "The repository layer described in [structuring Flutter apps that stay readable](/articles/structuring-large-flutter-applications-using-clean-architecture) is where all of this lives, which is why it pays to have one before you need offline support.",
      ),
    ),
  ],
};
