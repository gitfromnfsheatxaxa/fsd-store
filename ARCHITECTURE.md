# ARCHITECTURE.md — NovaStore

The ledger. Read this before adding files; update it when structure changes.

## Rung: Feature-Sliced Design

Chosen because the codebase has real **entity-level reuse pressure** — a `User` is rendered by
the users table, the dashboard activity feed, the orders customer column, and the analytics
country chart. Four consumers of one business entity is the trigger for an `entities/` layer;
multi-entity composed sections are the trigger for `widgets/`. FSD is earned here, not decorative.

```
app/                 Next.js routing + thin page composition
src/
  widgets/           composed page sections (may import features, entities, shared)
  features/          user interactions        (may import entities, shared)
  entities/          business entities        (may import shared)
  shared/            primitives, api client, config, lib, hooks  (imports nothing above)
```

**Dependency rule — imports flow downward only:**

```
app → widgets → features → entities → shared
```

A layer may never import from a layer above it. `shared/` is a leaf: it must stay extractable on
its own, which means it may not know that `entities/` or `features/` exist. Two consequences that
are easy to get wrong, because the import looks harmless and the type erases at build time:

- A chart primitive owns its own datum shape (`shared/ui/charts/types.ts`), and the aggregation
  that feeds it conforms to that. The reverse — the primitive importing the producer's type — is
  what turns `shared/ui/charts → features/analytics → entities/order → shared/lib` into a cycle.
- `shared/api/query-keys.ts` takes each query as a **type parameter** rather than importing the
  entity's `*Query` type. Inference at the call site is identical; the layer stays clean.

## Same-layer slices, and the `@x` exception

Slices on the *same* layer may not import each other. Cross-slice work either moves down a layer
(if two slices need the same thing, it belongs below both) or is composed a layer up.

Where a genuine cross-slice dependency is unavoidable, FSD's sanctioned escape hatch is a
**`@x` public API**: the *owning* slice publishes exactly what one named consumer may see. The
coupling becomes explicit, directional, and greppable, instead of an implicit cycle.

Two exist, and they are the only legal same-layer edges in the tree:

| File | Publishes | To |
|---|---|---|
| `entities/user/@x/order.ts` | `getAllUsers`, `User` | `entities/order` — an order genuinely has a customer, and `/carts` returns only a `userId` |
| `features/theme/@x/command-palette.ts` | `useThemeStore` | `features/command-palette` — the ⌘K palette offers a theme command |

Anything else that reaches sideways is a bug. The rules are mechanically checkable, and they are
meant to be checked:

```bash
grep -rn "from '@/src/\(features\|widgets\|entities\)" src/shared   # → empty
grep -rn "from '@/src/\(features\|widgets\)" src/entities           # → empty (@x is a deep path by design)
grep -rn "@/src/widgets/" src/widgets                               # → empty
```

## Slice anatomy

```
entities/<name>/
  model/     types + Zod schemas
  api/       typed fetchers
  lib/       derivation / pure helpers
  ui/        entity-owned presentation
  index.ts   ← the ONLY legal import path for other slices
```

Import through the slice root (`@/src/entities/user`), never deep (`.../user/lib/derive`).
Imports *within* a slice are relative (`../lib/recent`) and need no public API.

All 3 entity slices, all 7 widget slices, and every **dashboard** feature slice ship an
`index.ts`. The storefront's feature slices deliberately do not — see below.

## Decisions

### `src/pages/` is forbidden — the FSD pages layer collapses into `app/`

Next.js parses `src/pages/` as the legacy **Pages Router** and would route it. So the canonical
FSD `pages` layer lives in `app/*/page.tsx`, kept thin (widget composition only — no data
fetching, no business logic). The TZ's example tree lists `pages/`; this is a deliberate,
framework-forced deviation.

### A widget is self-sufficient, or it is not a widget

Two slices were filed as widgets and were not. `TrendPanel` and `SharePanel` import only from
`shared/` and take every string and datum through props — they are parameterised chart panels, so
they live in `shared/ui/charts/`. `StatsGrid` renders a `Kpis`, a type `features/analytics`
defines, so it lives in that feature's `ui/`. Both moves resolved widget→widget edges by putting
the shared thing *below* both consumers rather than letting one reach sideways for it.

The same test cuts the other way: the dashboard sidebar and topbar were two slices sharing one
`NAV_GROUPS` and one layout, so they are one slice (`dashboard-shell`). The recent-activity feed
had exactly one consumer and was never reused, so it is part of `dashboard-overview` rather than a
slice of its own. A "widget" with a single consumer that only ever renders inside that consumer is
a component of it.

### The storefront is not restructured

Never change structure and behavior at once. `src/app/(customer)/` and the existing
`features/{auth,cart,products,navbar,footer}` slices predate the dashboard, work, and are left
alone — including their deep imports and their missing `index.ts` files. The `entities/` and
`widgets/` layers were added alongside. Migrating storefront slices onto them is a separate,
baseline-first migration (v-next), not a rider on this change.

### The root layout stays neutral

The dashboard mounts its own providers inside `app/dashboard/layout.tsx`. The root layout gains
only the blocking no-FOUC theme script — anything more would leak dashboard concerns into the
storefront. `ThemeScript` is imported directly rather than through `features/theme`'s public API
for the same reason: a barrel there would pull `ThemeToggle` (and next-intl, which the storefront
does not mount) into every customer page's module graph to emit twelve lines of inline JS.

### Data derivation is deterministic, never random

`dummyjson.com` has no dates or statuses. All of them are derived from a seeded PRNG keyed on
the entity id (`shared/lib/deterministic.ts`). **Never use `Math.random()`** in a derivation —
it breaks chart stability, makes KPIs disagree with tables, and causes hydration mismatches.
Derivations take the epoch as an argument (`shared/lib/time.ts`) rather than reading the clock,
so two components rendering a millisecond apart cannot land either side of a day boundary.

The derivation window and the chart's month buckets are **one definition**, not two constants that
happen to agree: `ANALYTICS_WINDOW_DAYS` is measured from the buckets. Twelve calendar months are
never exactly 365 days, and the gap is not academic — a hardcoded 365 derived ~3% of orders into a
sliver before the first bucket, where they counted toward the KPI cards and appeared in no bar.

## Conventions

- Components `PascalCase.tsx`; folders `kebab-case`; hooks `use-*.ts` / `useX`.
- Business logic lives in `lib/`, never inline in a component.
- No `any`. API responses are parsed at the boundary before entering the app.
- Server state → TanStack Query. Client state → Zustand. URL-shareable state → `searchParams`.
- Every query renders skeleton / empty / error+retry.
- A shared primitive never reads a business translation namespace — copy arrives as props, or
  from `common`. Otherwise it renders `MISSING_MESSAGE` for any consumer that does not own that
  namespace.

## Known flags

- 🟡 Storefront slices are pre-FSD (no `entities/`, no public APIs, some same-layer deep imports)
  — incremental migration pending, deliberately out of scope here.
- 🟡 Tests cover the pure layers that can silently lie — derivation, aggregation, CSV escaping
  (54 tests). UI is covered by typecheck, build and a manual pass; there is no component or e2e
  suite, because the repo has neither jsdom nor a testing library and adding them was not worth
  the trade against the closing quality gates.
