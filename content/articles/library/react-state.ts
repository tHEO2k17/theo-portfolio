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

export const reactState: ArticleSource = {
  slug: "how-to-structure-a-react-frontend-so-ui-data-and-state-do-not-collide",
  title: "Structuring React So State Has One Owner",
  subtitle:
    "Most frontend bugs are ownership bugs: two components fetching the same data, or state copied where it should be derived. Decide where each kind of state lives, and most of them disappear.",
  excerpt:
    "How to structure a React frontend: separate server, URL, form and UI state, give each piece one owner, derive instead of syncing, and keep components thin.",
  publishedAt: "2025-09-25",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Engineering Notes",
  noteType: "Engineering Notes",
  tags: ["React", "State Management", "Frontend", "TanStack Query"],
  related: [
    "structuring-large-flutter-applications-using-clean-architecture",
    "how-to-design-api-endpoints-that-stay-small-predictable-and-easy-to-test",
    "lessons-from-building-cloud-native-systems-with-nextjs-and-nestjs",
  ],
  readMore: [
    ref("React: Choosing the state structure", "https://react.dev/learn/choosing-the-state-structure"),
    ref("React: You might not need an effect", "https://react.dev/learn/you-might-not-need-an-effect"),
    ref("TanStack Query overview", "https://tanstack.com/query/latest/docs/framework/react/overview"),
    ref("React documentation", "https://react.dev/learn"),
  ],
  sections: [
    section(
      "triple-fetch",
      "Three components, one profile, three requests",
      p(
        "I have built React frontends for fintech products at Nsano and admin interfaces at Code Raccoon, and the most common structural problem I see is not a missing library. It is that nobody decided who owns each piece of state, so every component that needs something fetches or stores its own copy.",
      ),
      note(
        "Illustrative example",
        "A dashboard has a header, a sidebar and a main panel. Each needs the current user's profile, and each calls `/profile` in its own `useEffect`. The page makes three identical requests, each component shows its own loading spinner, and after the user edits their name, the header shows the old one until a full reload.",
      ),
      p(
        "The fix is not to add a global store and put everything in it. It is to recognise that a frontend holds several different kinds of state, and that each kind has a natural owner.",
      ),
    ),
    section(
      "kinds-of-state",
      "Name the kind of state before choosing where it lives",
      ul(
        "Server state: data that lives on the server and is cached in the browser, such as the profile, a list of orders or account balances. It can go stale and needs refetching.",
        "URL state: anything that should survive a refresh or be shareable, such as filters, the current page, the selected tab or a search query.",
        "Form state: what the user is typing before they submit.",
        "UI state: local and ephemeral, such as whether a menu is open or which row is hovered.",
        "Shared client state: genuinely global values that are not on the server, such as a theme choice. There is usually less of this than people expect.",
      ),
      diagram({
        label: "Where should this state live?",
        description:
          "A decision path. If the data comes from the server, use a server-state cache. If it should survive a refresh or be shared as a link, put it in the URL. If it can be calculated from other state, derive it during render. If only one component needs it, keep it local. Only what remains goes into shared client state.",
        mermaid: `
flowchart TB
    Q1{"Comes from the server?"} -- "Yes" --> A["Server-state cache"]
    Q1 -- "No" --> Q2{"Shareable, or survives refresh?"}
    Q2 -- "Yes" --> B["URL search params"]
    Q2 -- "No" --> Q3{"Derivable from other state?"}
    Q3 -- "Yes" --> C["Derive in render"]
    Q3 -- "No" --> Q4{"Used by one component?"}
    Q4 -- "Yes" --> D["Local useState"]
    Q4 -- "No" --> E["Shared store"]`,
        nodes: [
          "If the data comes from the server, keep it in a server-state cache.",
          "Otherwise, if it should survive a refresh or a shared link, put it in the URL.",
          "Otherwise, if it can be calculated from other state, derive it during render.",
          "Otherwise, if only one component needs it, use local state.",
          "Only what is left belongs in shared client state.",
        ],
      }),
      p(
        "Walk through this for each piece of state in a feature, and the large global store most teams reach for usually shrinks to a few values.",
      ),
    ),
    section(
      "server-state",
      "Server state belongs in a cache with one key",
      p(
        "Server state is the source of most duplication, because it looks like ordinary state but behaves differently: it is shared, asynchronous and can be out of date. A server-state library such as TanStack Query handles caching, deduplication, refetching and invalidation, so components ask for data by key and never manage the request themselves.",
      ),
      code(
        "tsx",
        "Illustrative example: one hook owns the profile",
        `
// features/account/use-profile.ts
export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (profile) => queryClient.setQueryData(["profile"], profile),
  });
}

// Header, sidebar and panel all call useProfile().
// The cache makes one request and every component sees the update.`,
      ),
      p(
        "Three components calling `useProfile()` now share one request and one cached value. When the user edits their name, the mutation updates the cache and every consumer re-renders with the new value. No component knows how the profile is fetched.",
      ),
    ),
    section(
      "derive",
      "Derive instead of syncing",
      p(
        "The second large source of bugs is state that copies other state and is kept in step with an effect. The React documentation is direct about this: if something can be calculated from props or existing state, calculate it during render instead of storing it.",
      ),
      code(
        "tsx",
        "Illustrative example: removing an effect that syncs state",
        `
// Before: two sources of truth, kept in step by an effect
const [orders, setOrders] = useState<Order[]>([]);
const [visible, setVisible] = useState<Order[]>([]);
useEffect(() => {
  setVisible(orders.filter((o) => o.status === status));
}, [orders, status]);

// After: one source of truth, derived on render
const { data: orders = [] } = useOrders();
const visible = orders.filter((o) => o.status === status);`,
      ),
      p(
        "The version with the effect renders twice for every change and can briefly show inconsistent data. The derived version cannot get out of step, because there is nothing to keep in step. If the calculation is expensive, wrap it in `useMemo`; do not move it into state.",
      ),
    ),
    section(
      "url-state",
      "Put shareable state in the URL",
      p(
        "Filters, sorting, pagination and selected tabs feel like UI state, but users expect them to survive a refresh, the back button and a shared link. Storing them in the URL's search parameters makes the URL the owner, and every component reads from the same place.",
      ),
      code(
        "tsx",
        "Illustrative example: the status filter lives in the URL (React Router)",
        `
// React Router's useSearchParams. In Next.js, read with useSearchParams()
// from next/navigation and update with router.replace().
const [params, setParams] = useSearchParams();
const status = params.get("status") ?? "all";

function selectStatus(next: string) {
  setParams((current) => {
    current.set("status", next);
    current.delete("page"); // a new filter starts at page one
    return current;
  });
}`,
      ),
    ),
    section(
      "thin-components",
      "Keep components thin enough to read in one pass",
      p(
        "Once state has clear owners, components can be split along a simple line: hooks own data and behaviour, components render. A component that fetches, transforms, validates and renders is hard to read and harder to test. A component that receives data and calls functions is easy to do both with.",
      ),
      h("Organise by feature"),
      p(
        "Group code by feature rather than by type. A `features/orders` folder that contains its hooks, components, API calls and tests is easier to change than the same files scattered across `components`, `hooks` and `services` folders. Shared components earn a place in a common folder when a second feature uses them.",
      ),
      code(
        "text",
        "A feature-first layout",
        `
src/
  features/
    orders/
      api.ts              fetchOrders, cancelOrder
      use-orders.ts       query and mutation hooks
      order-list.tsx      renders rows, no fetching
      order-filters.tsx   reads and writes URL params
      orders.test.tsx
    account/
      use-profile.ts
  components/             shared, feature-agnostic UI
  lib/                    http client, formatting`,
      ),
    ),
    section(
      "security-and-performance",
      "Security and performance notes",
      ul(
        "The browser is not a security boundary. Hiding a button for users without permission is a usability choice; the API must still enforce the rule.",
        "Never put secrets or tokens in client-side state that is persisted to local storage. Prefer HTTP-only cookies for session tokens where the architecture allows it.",
        "Server-state caches reduce requests, which matters on slow networks. Choose `staleTime` per query based on how fresh the data really needs to be.",
        "Lifting state too high causes unnecessary re-renders. Keep UI state as close as possible to where it is used.",
      ),
      note(
        "Trade-off",
        "A server-state library is another dependency and another concept for the team to learn. For a small app with a handful of requests, a shared custom hook and React context can be enough. The principle, one owner per piece of state, matters more than the tool.",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Classify state before choosing a tool: server, URL, form, UI or shared client state.",
        "Give server state one owner, a cache keyed by query, and let components ask for it.",
        "Derive values during render instead of syncing them with effects.",
        "Put filters, pages and tabs in the URL.",
        "Let hooks own data and behaviour, and let components render.",
      ),
      p(
        "The same idea, one owner for each piece of data, shapes mobile apps too. See [structuring Flutter apps that stay readable](/articles/structuring-large-flutter-applications-using-clean-architecture).",
      ),
    ),
  ],
};
