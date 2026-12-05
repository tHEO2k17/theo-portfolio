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

export const flutterArchitecture: ArticleSource = {
  slug: 'structuring-large-flutter-applications-using-clean-architecture',
  title: 'Structuring Flutter Apps That Stay Readable',
  subtitle:
    'A Flutter app that is fine at three screens can collapse at twelve. Thin views, repositories that own data, and models kept apart from the API keep it changeable.',
  excerpt:
    'How to structure a growing Flutter app: thin views, view models, repositories that own data access, DTOs kept at the edge, and tests that skip the widget tree.',
  publishedAt: '2025-12-17',
  updatedAt: '2026-12-04',
  ...AUTHOR,
  category: 'Engineering Notes',
  noteType: 'Engineering Notes',
  tags: ['Flutter', 'Mobile', 'Architecture', 'Riverpod', 'Testing'],
  related: [
    'how-to-build-offline-first-mobile-features-for-unstable-networks',
    'how-to-structure-a-react-frontend-so-ui-data-and-state-do-not-collide',
    'developing-scalable-solutions-for-ghanaian-users-as-a-secure-software-lifecycle-professional',
  ],
  readMore: [
    ref('Flutter: Guide to app architecture', 'https://docs.flutter.dev/app-architecture/guide'),
    ref(
      'Flutter: Architecture recommendations',
      'https://docs.flutter.dev/app-architecture/recommendations',
    ),
    ref(
      'Flutter: Offline-first support',
      'https://docs.flutter.dev/app-architecture/design-patterns/offline-first',
    ),
    ref('Flutter: Performance best practices', 'https://docs.flutter.dev/perf/best-practices'),
    ref('Riverpod documentation', 'https://riverpod.dev/'),
  ],
  sections: [
    section(
      'where-it-breaks',
      'Fine at three screens, broken at twelve',
      p(
        "I have spent a good part of my career in Flutter: I owned the production app at Borga Money end to end, including its architecture and state management, built Flutter field apps as a consultant on [Grundfos's Flow platform](/work/grundfos-flow), and took Banbo to the app stores on my own. The structural problems that appear as these apps grow are remarkably consistent, and they rarely have anything to do with Flutter itself.",
      ),
      p(
        'A new app starts with a few screens, and putting an HTTP call inside a widget feels harmless. By the time there are a dozen screens, the same patterns have multiplied:',
      ),
      ul(
        'Widgets call APIs directly, so two screens parse the same response in slightly different ways.',
        'Error handling and retry logic are copied between screens and drift apart.',
        'Business rules live in `build` methods and button handlers, so testing one rule means pumping a whole screen.',
        'State management providers quietly become a second place to hide business logic.',
      ),
      p(
        'The cure is not a heavyweight pattern for its own sake. It is a small number of boundaries that let one part of the app change without dragging the rest with it. The code in this article is illustrative and not taken from any of those codebases.',
      ),
    ),
    section(
      'layers',
      'Three layers, each with one job',
      p(
        "Flutter's own architecture guide describes an app in terms of a UI layer and a data layer, with an optional domain layer between them. I find that vocabulary useful because it is concrete and widely understood, and because it matches what actually needs separating.",
      ),
      diagram({
        label: 'Layers in a Flutter feature',
        description:
          'The view renders state and forwards user actions to its view model. The view model holds screen state and calls use cases or repositories. Use cases hold rules that span repositories. Repositories are the single source of truth for a type of data and use services to talk to the API or local storage.',
        mermaid: `
flowchart TB
    subgraph UI["UI layer"]
        V["View (widgets)"] --> VM["View model"]
    end
    subgraph Domain["Domain layer (optional)"]
        UC["Use case"]
    end
    subgraph Data["Data layer"]
        R["Repository"] --> S1["API service"]
        R --> S2["Local storage"]
    end
    VM --> UC
    VM --> R
    UC --> R`,
        nodes: [
          'UI layer: the view renders state and passes user actions to the view model.',
          'The view model holds screen state and calls a use case or a repository.',
          'Domain layer, optional: use cases hold rules that combine several repositories.',
          'Data layer: a repository is the single source of truth for one type of data.',
          'The repository uses an API service and local storage to read and write that data.',
        ],
      }),
      h('Views'),
      p(
        'Widgets should only render state and forward intent. If a widget contains an `if` that encodes a business rule, such as whether a user may withdraw, that rule belongs further down. A useful test: could you redesign this screen without touching anything except widgets?',
      ),
      h('View models'),
      p(
        'A view model turns data into screen state, including loading and error states, and exposes the actions a screen can take. In a Riverpod app this is usually a `Notifier` or `AsyncNotifier`; with `provider` or plain Flutter it might be a `ChangeNotifier`. The tool matters less than the rule that a view model talks to repositories, never to HTTP clients directly.',
      ),
      h('Repositories and services'),
      p(
        'A repository owns one kind of data: fetching, caching, mapping and deciding when to go to the network. Services are thin wrappers around a single external source, such as a REST API, a local database or a platform plugin. Repositories hide which services they use, which is what makes offline support or a backend change possible later without rewriting screens.',
      ),
      h('Use cases, only when needed'),
      p(
        'Add a domain layer when a rule spans several repositories or is reused across screens, for example "a transfer needs a verified account, a sufficient balance and an accepted quote". For a screen that simply shows a list, a use case that forwards one call is ceremony without value.',
      ),
    ),
    section(
      'dtos',
      'Keep API shapes at the edge',
      p(
        'The single change that saves the most pain is refusing to let API response types leak into the rest of the app. A data transfer object mirrors the JSON exactly, including its awkward names and stringly typed numbers. The domain model is what the app actually wants to work with. The repository maps one to the other.',
      ),
      code(
        'dart',
        'Illustrative example: a repository that maps a DTO to a domain model',
        `
/// Mirrors the API response. Lives only in the data layer.
class WalletDto {
  const WalletDto({required this.available, required this.currency});
  final String available; // e.g. "120.50" from the API
  final String currency;
}

/// What the rest of the app uses. Money is held in minor units.
class WalletBalance {
  const WalletBalance({required this.availableMinor, required this.currency});
  final int availableMinor;
  final String currency;
}

class WalletRepository {
  WalletRepository(this._api);
  final WalletApi _api;

  Future<WalletBalance> fetchBalance() async {
    final dto = await _api.getWallet();
    return WalletBalance(
      availableMinor: parseMinorUnits(dto.available),
      currency: dto.currency,
    );
  }
}`,
      ),
      p(
        'When the API renames a field, adds a wrapper object or changes a number to a string, the change stops at the repository. Screens and rules keep working, and the compiler points to the single mapping that needs updating.',
      ),
    ),
    section(
      'state',
      'State management without hiding logic in it',
      p(
        'State management libraries are where architecture most often slips, because a provider can do anything. Treat providers as wiring and view models, not as a place for rules. The example below uses Riverpod, but the shape is the same with other tools.',
      ),
      code(
        'dart',
        'Illustrative example: a view model and a thin view with Riverpod',
        `
final walletRepositoryProvider = Provider<WalletRepository>((ref) {
  return WalletRepository(ref.watch(walletApiProvider));
});

class WalletBalanceNotifier extends AsyncNotifier<WalletBalance> {
  @override
  Future<WalletBalance> build() {
    return ref.watch(walletRepositoryProvider).fetchBalance();
  }

  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(
      () => ref.read(walletRepositoryProvider).fetchBalance(),
    );
  }
}

final walletBalanceProvider =
    AsyncNotifierProvider<WalletBalanceNotifier, WalletBalance>(
  WalletBalanceNotifier.new,
);

class WalletScreen extends ConsumerWidget {
  const WalletScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final balance = ref.watch(walletBalanceProvider);
    return balance.when(
      data: (value) => BalanceCard(balance: value),
      loading: () => const BalanceSkeleton(),
      error: (_, __) => RetryPanel(
        onRetry: () => ref.read(walletBalanceProvider.notifier).refresh(),
      ),
    );
  }
}`,
      ),
      p(
        'Every state the screen can be in, including loading and error, is explicit. The widget has no idea where the balance comes from, and the repository has no idea a screen exists.',
      ),
    ),
    section(
      'folders',
      'Organise folders by feature, not by layer',
      p(
        'Folders named `models`, `screens` and `services` at the top level look tidy at first, but every feature change then touches four distant folders. Grouping by feature keeps related code together and makes ownership obvious. Shared code earns its place in a common folder only when a second feature actually needs it.',
      ),
      code(
        'text',
        'A feature-first layout',
        `
lib/
  features/
    wallet/
      data/          wallet_api.dart, wallet_dto.dart, wallet_repository.dart
      domain/        wallet_balance.dart, transfer_rules.dart
      ui/            wallet_screen.dart, wallet_view_model.dart, widgets/
    onboarding/
      ...
  core/              http client, storage, theming, error types
  main.dart`,
      ),
    ),
    section(
      'testing',
      'Test rules and mapping without the widget tree',
      p(
        'The payoff of these boundaries shows up most clearly in tests. Mapping, rules and view model behaviour can all be tested with plain Dart unit tests and fakes, which run in milliseconds. Widget tests then only need to check that a screen renders each state correctly.',
      ),
      code(
        'dart',
        'Illustrative example: testing the repository with a fake service',
        `
class FakeWalletApi implements WalletApi {
  FakeWalletApi(this.response);
  final WalletDto response;

  @override
  Future<WalletDto> getWallet() async => response;
}

void main() {
  test('maps the API amount to minor units', () async {
    final repository = WalletRepository(
      FakeWalletApi(const WalletDto(available: '120.50', currency: 'GHS')),
    );

    final balance = await repository.fetchBalance();

    expect(balance.availableMinor, 12050);
    expect(balance.currency, 'GHS');
  });
}`,
      ),
      note(
        'Trade-off',
        'Layers cost files and indirection. For a prototype or a three-screen app, a widget calling a repository directly is fine. Introduce view models and use cases when a second screen needs the same data or a rule needs a test, not on day one.',
      ),
    ),
    section(
      'performance-and-security',
      'Performance and security follow from the same boundaries',
      ul(
        'Rebuilds stay cheap when views watch only the state they render. A view model that exposes one large object forces every listener to rebuild on every change.',
        'Repositories are the natural place to cache and to decide when to go to the network, which matters on slow or metered connections.',
        'Tokens and other secrets belong in platform secure storage, behind a service. No widget or view model should read them directly.',
        'Mapping at the edge is also where to reject malformed or unexpected API data, rather than letting it fail deep inside a screen.',
      ),
    ),
    section(
      'takeaways',
      'Takeaways',
      ul(
        'Keep widgets to rendering and forwarding intent. Rules live in view models or use cases.',
        'Make each repository the single source of truth for one type of data, and keep API DTOs inside the data layer.',
        'Treat state management providers as wiring, not as a place to hide logic.',
        'Group code by feature, and add layers when a real second use appears.',
        'Test mapping and rules with plain unit tests. Use widget tests for rendering states.',
      ),
      p(
        'The goal is not architectural purity. It is being able to change one screen, one API or one rule without fear. When the network is part of the problem, the same data layer is what makes [offline-first features](/articles/how-to-build-offline-first-mobile-features-for-unstable-networks) possible.',
      ),
    ),
  ],
};
