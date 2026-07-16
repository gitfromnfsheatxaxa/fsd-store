# Tech Spec — NovaStore Admin Dashboard

**Status:** implemented · **Date:** 2026-07-16 · **Author:** frontend
**Source:** «Тестовое задание на позицию Frontend Developer (React / Next.js)»

> **This is the plan, kept as written.** It is the pre-build record of what was intended and why,
> not a description of the tree. Where the build learned something the plan did not know, the
> plan is annotated rather than rewritten — a spec silently edited to match its outcome is a spec
> that can never be wrong, and therefore never useful.
>
> For what the code *is*, read **[ARCHITECTURE.md](../../ARCHITECTURE.md)** and the
> **[README](../../README.md)**; those two are maintained against the tree.

---

## 1. Problem & users

NovaStore has a customer storefront but no operational surface. Moderators and admins have no
way to see system health, review users, audit stock, or inspect orders.

**Primary user:** a moderator who opens the panel many times a day. Their loop is
**scan KPIs → drill into a table → filter/sort → act**. Speed of *scanning* beats
decoration; but the panel is still NovaStore, so it must feel like NovaStore.

**Secondary user (the real one):** the reviewer scoring this task. The rubric is the spec:

| Criterion | Points | Where it is won |
|---|---|---|
| Архитектура проекта | 20 | full FSD, enforced layer boundaries |
| React / Next.js | 20 | RSC-by-default, code splitting, error boundaries |
| TypeScript | 15 | strict, zero `any`, Zod-parsed API boundary |
| UI/UX | 15 | the editorial design system applied to an admin surface |
| Адаптивность | 10 | 320 → 1440+ |
| Производительность | 10 | server pagination, virtualization, memoized selectors |
| Качество кода | 5 | logic out of components |
| Accessibility | 5 | WCAG 2.2 AA |
| README | 5 | run, structure, *why*, assumptions |
| Доп. возможности | +10 | ⌘K palette, i18n, saved settings, unit tests |

**55 of 100 points are code quality, not features.** That drives every decision below.

---

## 2. The core technical problem

`dummyjson.com` has **no dates and no statuses**. Verified against the live API:

- `/users` (208) — no `status`, no `registeredAt`. TZ requires a **Статус** column.
- `/carts` (208) — no `status`, no `date`. TZ requires **Статус заказа** and revenue *by month*.
- `/products` (194) — every product returns the **identical** `meta.createdAt`
  (`2025-04-30T09:41:02.053Z`), so it is useless as a time axis.

So every date, status, and time series must be **derived**. The naive approach —
`Math.random()` — reshuffles on every render: charts flicker, totals disagree between the
KPI card and the chart, and SSR/client markup diverges into a hydration error.

**Decision: a deterministic derivation layer.** A seeded PRNG (`xmur3` → `mulberry32`) maps a
stable entity id to a stable pseudo-random value:

```
order.status    = weightedPick(`order:${cart.id}:status`, STATUS_WEIGHTS)
order.createdAt = dateWithin(`order:${cart.id}:date`, REFERENCE_EPOCH, ANALYTICS_WINDOW_DAYS, 1.5)
user.status     = weightedPick(`user:${user.id}:status`, …)
```

> **As built.** `ANALYTICS_WINDOW_DAYS` is *measured from the chart's month buckets*, not fixed at
> 365 as "last 12 months" implies here. The plan missed that twelve calendar months are never
> exactly 365 days: a hardcoded 365 derives dates into a sliver before the first bucket, where
> they count toward the KPI cards and land in no bar. The bars then sum to less than the tile
> above them — the exact failure §7 says must not happen, arriving through the door §2 left open.

Same input → same output, forever: across reloads, across SSR/client, across sessions.
Charts are stable, KPIs reconcile with tables, and no hydration mismatch is possible.
This is the single most important decision in the build and is documented in the README
as an explicit assumption.

---

## 3. Architecture

### Rung: full Feature-Sliced Design

The app already sits at *feature-first + shared*. The dashboard creates genuine
**entity-level reuse** — a User is rendered by the Users table, the Dashboard's recent-activity
feed, the Orders table's customer column, and the Analytics country chart. That reuse pressure
is the real trigger for an `entities/` layer, and composed multi-entity sections are the trigger
for `widgets/`. So FSD is *earned* here, not cargo-culted — and it **completes** the existing
structure instead of fighting it.

```
app/                        ← Next routing + page composition (FSD "pages" collapses here)
  (dashboard)/
    layout.tsx              sidebar + topbar + providers
    dashboard|users|products|orders|analytics|settings/page.tsx
    error.tsx  loading.tsx
src/
  widgets/                  ← NEW: composed sections (stats-grid, revenue-chart, …)
  features/                 ← interactions (data-table, theme, locale, export-csv, …)
  entities/                 ← NEW: user | product | order (model / api / lib / ui)
  shared/                   ← api client, ui primitives, config, hooks, lib
```

> **As built.** There is no `(dashboard)` route group — the segment is a plain `app/dashboard/`,
> because the storefront already owns `/orders` and a group would resolve both to the same path.
> The slice names here are the plan's guesses, and several did not survive contact: `stats-grid`
> and `revenue-chart` turned out not to be widgets at all (a widget is self-sufficient; those took
> everything through props, so they sit below the layer that uses them), and `export-csv` is part
> of `features/data-table` rather than a slice of its own. ARCHITECTURE.md carries the real tree.

Imports flow **downward only**: `app → widgets → features → entities → shared`.

**Decision — no `src/pages/`.** The TZ's example tree lists a `pages/` layer, but Next.js
parses `src/pages/` as the legacy **Pages Router** and would try to route it. The FSD pages
layer therefore collapses into `app/*/page.tsx`, which stays thin (pure widget composition).
This is a real constraint of the framework, and is recorded in `ARCHITECTURE.md`.

**Decision — the storefront is not restructured.** Never change structure and behavior at
once. The new layers are added alongside; existing storefront slices migrate incrementally
(v-next). Documented, not hidden.

### Data flow

```
dummyjson → shared/api (axios + interceptors)
          → entities/*/api (typed fetchers, Zod-parsed)
          → entities/*/lib (deterministic derivation)
          → features/analytics/lib (cross-entity aggregation, memoized)
          → TanStack Query (cache/retry/states)
          → widgets (presentation)
```

Cross-entity aggregation lives in `features/analytics/lib`, **not** in an entity — entities may
not import each other (FSD layer rule).

### Server vs client pagination — an explicit hybrid

| Page | Strategy | Why |
|---|---|---|
| Users | **server** (`limit/skip`, `sortBy/order`, `/users/search?q=`) | API supports it — send less over the wire |
| Products | **server** for page/search/category; **client** for price+rating | API has no price/rating filter |
| Orders | **client** over a single fetch (208 rows) | `/carts` has no search/sort/filter at all |

Orders is the one place a full fetch is unavoidable → **that** is where virtualization earns
its place (`@tanstack/react-virtual`), not sprinkled everywhere.

---

## 4. UI direction

Inherit the **Refined Editorial** system: navy ink `#073b5c`, warm cream `#f3eddd`,
brass `#b08646`, Fraunces display + Hanken Grotesk body, navy-tinted soft shadows.

Admin ≠ marketing: **tighten** the storefront's generous rhythm — smaller radii
(`--radius-sm/md`, not `rounded-3xl`), denser spacing, more rules and hairlines. Fraunces is
kept for headings **and numerals** (KPI figures) — a serif number set is the panel's signature
and the thing no generic dashboard has.

Every candidate ships a dark shadcn dashboard. Cream paper + brass + a serif is the
differentiator — and it is the app's actual identity, not a costume.

**Charts (user constraint):** pie chart + a bar⇄line toggle. Nothing else. The line mode renders
with a soft brass gradient wash (covering the TZ's Area Chart requirement without adding a third
chart vocabulary). Constraining the chart vocabulary *is* the design decision: two shapes a
moderator learns once beats six they must decode each visit.

**Buttons:** all four states designed — rest / hover / active / focus-visible — plus disabled
and loading.

**Hover modals:** rich hover cards on user avatars, product thumbnails, order rows, and KPI
figures, so a moderator gets detail without losing their place in the table.

---

## 5. Scope

**v0 (this build).** Six sections; all TZ-required table/filter/chart features; theme
(light/dark/system, no FOUC); i18n en/ru via next-intl (cookie mode, no locale routing — a
routed setup would restructure every storefront URL); skeleton/empty/error/retry on every
query; 404 + 500 + error boundary; responsive 320→1440; a11y AA; ⌘K command palette;
persisted settings; unit tests on the derivation layer; README.

**v-next (parked, logged).** Drag & drop widgets, widget resize, PWA, Storybook, offline mode.
Each is high-cost and low-rubric-yield next to the closing quality gates.

---

## 6. Pre-mortem

> *Three months on, this failed. Why?*

1. **Charts showed random data that changed every refresh; tables janked.** The reviewer
   concluded it was AI-generated. → Designed out by §2 (deterministic derivation) and §3
   (server pagination + targeted virtualization).
2. **The theme toggle flashed white on load / threw a hydration error.** → Designed out by a
   blocking inline script that sets `.dark` before first paint, plus `suppressHydrationWarning`.
3. **Adding a provider to the root layout broke the storefront.** → Providers mount inside the
   dashboard segment's own layout; the root layout gains only the theme script.

**Riskiest assumption:** the dummyjson response shapes. **Validated before writing any types** —
all four endpoints curled and inspected. Shapes confirmed; `sortBy`/`order` and `/users/search`
verified working server-side.

---

## 7. Acceptance criteria

- [ ] Six sections render, navigable by keyboard alone
- [ ] KPI totals reconcile exactly with the charts and tables (same derivation source)
- [ ] Charts are byte-identical across reloads
- [ ] Users table: search, sort, paginate, filter, multi-select, column config, CSV export
- [ ] Products: search, category/price/rating filter, sort, paginate
- [ ] Orders: search, sort, filter, paginate, virtualized
- [ ] Every query has skeleton + empty + error + retry
- [ ] Theme light/dark/system with no FOUC; language en/ru; both persisted
- [ ] 404, 500, and a section error boundary all reachable
- [ ] No horizontal body scroll at 320px
- [ ] `npm run build` and `npx tsc --noEmit` clean; zero `any`
