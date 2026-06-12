# DESIGN.MD

The visual companion to `CLAUDE.md`. `CLAUDE.md` covers architecture and conventions; this file covers what the app *looks* like — tokens, type, spacing, and the component patterns that make Clearwork feel like Clearwork.

The leads dashboard (`src/app/(app)/dashboard/leads/` and its `[id]/` subtree) is the canonical reference. When something here is ambiguous, those pages are the source of truth.

## Principles

- **Paper, not panels.** Surfaces are soft white over a near-white page (`--leads-surface` on `--leads-card`), separated by hairline rings (`ring-1 ring-leads-divider`) and a 1px depth shadow — not drop-shadowed cards.
- **Serif for feel, sans for utility.** Fraunces carries display moments (page titles, hero numerals); Geist handles every UI surface; uppercase tracked labels build hierarchy without bold weights everywhere.
- **Color is meaningful.** Status pills are the only consistently saturated surfaces. Everything else is neutral — accent cyan (`--leads-accent`) is reserved for the primary action, links, and "current" indicators.
- **Density follows context.** Page chrome breathes (`p-6 lg:p-12`); tables breathe (`py-7` rows); menus and dropdowns are compact (`px-2.5 py-2`).
- **Server shells, client leaves.** Visual composition is built up by Server Components with `"use client"` only where interactivity lives — see the matching architecture rule in `CLAUDE.md`.

## Color tokens

All tokens live CSS-first in `src/styles/globals.css` under `@theme` / `@theme inline`. Reference them as Tailwind classes (`bg-leads-card`, `text-leads-text-muted`, `ring-leads-divider`). **Never inline hex in components** — add a new token if a needed value doesn't exist.

### Leads palette

| Token | Hex | Use |
| --- | --- | --- |
| `--leads-surface` | `#fbfcfd` | Page background under cards |
| `--leads-card` | `#ffffff` | Card / surface fill |
| `--leads-accent` | `#36b5d1` | Primary action, links, focus, "current" indicators |
| `--leads-accent-hover` | `#2aa3bf` | Primary action hover |
| `--leads-text-strong` | `#2d3748` | Headings, primary text |
| `--leads-text-body` | `#4a5568` | Body copy |
| `--leads-text-muted` | `#8a99a8` | Labels, hints, timestamps |
| `--leads-divider` | `#edf1f4` | Hairline borders, ring color, separators |
| `--leads-stale` | `#e03b3b` | Warning / stale indicator |

### Status pill palette

Defined in `src/app/(app)/dashboard/leads/lead-status.ts` (`STATUS_META`). The only saturated colors in the app.

| Status | Background | Foreground |
| --- | --- | --- |
| `new` | `#D6EEF2` | `#2A7B8C` |
| `in_communication` | `#BFE6EE` | `#1F6E81` |
| `awaiting_reply` | `#EFD3C9` | `#FFFFFF` |
| `pending_payment` | `#F5DDB7` | `#7A5418` |
| `booking` | `#4FC4A1` | `#FFFFFF` |
| `on_hold` | `#E6DED2` | `#6B5B45` |
| `closed` | `#E4E8EC` | `#6B7785` |

Order is defined by `STATUS_ORDER` in the same file — use it; don't re-list statuses by hand.

### Neutral / sidebar palette

The floating sidebar (`src/components/app/app-sidebar-client.tsx`) uses Tailwind neutrals rather than the leads palette: white surface, `neutral-200/70` for active state, `neutral-600` for sub-items, `neutral-900` for active text. Treat this as the "chrome" palette — separate from in-page content.

## Typography

Three font families are wired in `globals.css`:

| Family | CSS var | Use |
| --- | --- | --- |
| Geist sans | `--font-geist-sans` (→ `--font-sans`) | Body, UI, tables, forms — the default |
| Fraunces | `--font-fraunces` (→ `--font-display`) | Display: marketing/auth headings, eventual hero numerals |
| Nunito | `--font-nunito` (→ `--font-rounded`) | Reserved for rounded-UI moments; sparing use |

### Type scale

| Role | Tailwind | Used in |
| --- | --- | --- |
| Page title (H1) | `text-4xl lg:text-5xl font-extrabold tracking-tight` | Leads index, lead detail |
| Card title (H3) | `text-xl font-semibold` | BentoCard |
| Section label | `text-[13px] font-semibold tracking-tight` | Notes / Quick actions headers |
| Body | `text-[15px]` | Lead row names, descriptions |
| Note text | `text-[13.5px] leading-relaxed` | Notes list items |
| Metadata label | `text-[11px] font-semibold tracking-[0.12em] uppercase` | Stat labels ("TOTAL", "AGE") |
| Button (primary) | `text-xs font-bold tracking-[0.18em] uppercase` | Pill buttons |
| Timestamp | `text-[10px] tabular-nums` or `text-[11px]` | Timeline / notes timestamps |

`tabular-nums` on any number that may animate or align in a column.

## Spacing & layout

- **Page padding:** `p-6 lg:p-12` for top-level dashboard pages.
- **Section gap:** `gap-8` between major sections; `gap-6` inside the lead detail grid; `gap-4` inside the leads index grid.
- **Form fields:** `gap-1.5` between label and control; `gap-4` between fields in a dialog body.
- **BentoGrid rows:** `auto-rows-[22rem]` on the index, `auto-rows-[minmax(20rem,auto)]` on the detail page so cards expand to content.
- **Card internal padding:** ranges from `px-5 py-3` (compact list headers) to `px-6 pt-10 pb-44` (BentoCard with hover CTA). Stay inside the range — don't introduce new arbitrary values.
- **Table rows:** `py-7` body rows, `py-5` headers, `pl-6 pr-6` horizontal.

## Radii & elevation

- **Radii:** cards `rounded-2xl`; inputs / textareas / menus `rounded-lg`; menu content `rounded-xl`; pills, avatars, status chips, checkbox-circles `rounded-full`.
- **Standard card elevation:** `ring-1 ring-leads-divider shadow-[0_1px_0_rgba(20,40,60,0.02)]`. That is the *only* card shadow used outside BentoCard — don't introduce `shadow-md/lg` on content cards.
- **BentoCard** carries a layered shadow (`0_0_0_1px`, `0_2px_4px`, `0_12px_24px`) and an inset dark-mode glow — see `src/components/ui/bento-grid.tsx`. Use the component; don't reimplement the shadow.
- **Dropdowns / popovers:** `shadow-lg` is appropriate, paired with `ring-leads-divider`.

## Component patterns

Each entry points to the canonical implementation. Read the file when building a sibling pattern; don't reinvent.

- **Card container** — `bg-leads-card ring-1 ring-leads-divider rounded-2xl shadow-[0_1px_0_rgba(20,40,60,0.02)]`. Internal sections separated by `border-b border-leads-divider`. See `src/app/(app)/dashboard/leads/leads-table.tsx` and `src/app/(app)/dashboard/leads/[id]/notes-card.tsx`.
- **BentoCard** — 3-col grid, large titled card with a CTA that slides up on hover (`group-hover:translate-y-10`, `group-hover:opacity-100`). `src/components/ui/bento-grid.tsx`.
- **Status pill** — inline variant is a `rounded-full px-3 py-1 text-[13px] font-semibold` chip with `style={{ backgroundColor: meta.bg, color: meta.fg }}`. Table-cell variant fills the cell with the status background and adds a chevron dropdown. Both live in `leads-table.tsx`.
- **Primary button** — pill: `bg-leads-accent hover:bg-leads-accent-hover text-white rounded-full h-9 px-4` with the uppercase tracked button text.
- **Icon button** — `inline-flex size-8 items-center justify-center rounded-full`, lucide icon at `size-4`.
- **Form fields** — input `h-8 rounded-lg`, textarea `min-h-[60px] resize-none`, both with `focus-visible:ring-3 focus-visible:ring-ring/50`. The notes form swaps to `focus-visible:ring-leads-accent/20` when an accent focus is intentional.
- **Custom circle checkbox** — `size-5 rounded-full border-2 border-[#CBD5DC]` unchecked; `border-leads-accent bg-leads-accent` checked; `focus-visible:ring-2 ring-leads-accent/40`. Used in the leads table; reuse rather than the default square checkbox in leads-table contexts.
- **Dialog** — content `sm:max-w-md`; body is `flex flex-col gap-4`; field group is `flex flex-col gap-1.5`; footer with Cancel + primary pill.
- **Table** — fixed `<colgroup>` widths, hairline `border-b border-leads-divider` between rows. Skeleton state uses `bg-leads-divider` blocks (`h-4 w-XX rounded-md`, `size-5 rounded-full` for the checkbox).
- **Empty state** — `rounded-2xl` card, `flex flex-col items-center gap-4 px-6 py-24 text-center`, `text-2xl font-bold` headline over `text-[15px] text-leads-text-muted` description, primary pill CTA.
- **Status timeline** — horizontal on desktop with a dashed border separator, vertical on mobile with a left dashed border. Nodes: done = solid accent circle + check; current = larger circle with animated pulse dot; upcoming = `ring-leads-divider bg-leads-card`. `src/app/(app)/dashboard/leads/[id]/status-timeline.tsx`.
- **Quick actions row** — `flex items-center gap-3 px-5 py-3.5`, icon tile is `size-8 rounded-lg bg-leads-accent/10 text-leads-accent`, chevron at `size-4` translates on hover. Destructive rows shift to red-50 hover.
- **Sidebar** — floating variant, neutral palette, always composed from `SidebarMenu` / `SidebarMenuItem` / `SidebarMenuButton`. Never raw `<button>` or `<a>` inside the sidebar. See the convention in `CLAUDE.md`.

## Iconography

- **Library:** Lucide, exclusively.
- **Sizes:** `size-3.5` for sub-nav, `size-4` for inline / actions, `size-5` for primary affordances, `size-6` for large feature glyphs. Avoid intermediate values.
- **Stroke:** default `strokeWidth={2}`; bump to `2.5` or `3` only for emphasis (e.g. checkmarks on done states).
- **Color:** inherit from `currentColor` — set color on the parent text class, not the icon.

## Motion

- Defaults: `transition-colors`, `transition-transform`, `transition-opacity` with `duration-300` (hover reveals, card CTAs); `duration-200` for snappier UI toggles.
- Reserve `animate-pulse` for the "current" timeline node and similar single-purpose attention cues.
- `animate-spin` is only for `Loader2`.
- Avoid bespoke keyframes — if a motion feels needed, check whether a hover-driven transform/opacity composition already covers it.

## Dark mode

- Neutral chrome (sidebar, base shadcn tokens) adapts via the `.dark` class — see the `:root` / `.dark` blocks in `globals.css`.
- The **leads palette is intentionally light-only today** — `--leads-*` tokens hold absolute hex values and are not overridden under `.dark`. Treat dark-mode leads surfaces as a known gap; don't bolt on per-component `dark:` overrides until the palette story is decided.

## Where things live

- **Tokens** → `src/styles/globals.css` (`@theme` and `@theme inline`).
- **Status metadata & order** → `src/app/(app)/dashboard/leads/lead-status.ts`.
- **Primitives (shadcn)** → `src/components/ui/`.
- **App composites** → `src/components/app/`.
- **Page-local components** → flat siblings of `page.tsx` (per the convention in `CLAUDE.md`).

## Open questions

- Dark mode for the leads palette — no decision yet on whether to invert the soft palette or define a separate dark surface set.
- Whether to rename `--leads-*` to a generic surface palette as billing / account / dashboard root adopt the same look.
- Toast / notification visual pattern is not yet defined.
