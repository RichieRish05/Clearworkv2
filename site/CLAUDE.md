# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Clearwork — a client-management SaaS for solo creative freelancers (the "we never touch your money" wedge via Stripe Connect). The product PRD lives one level up at `../PRD.MD` and is the source of truth for scope/intent; this `site/` directory is the Next.js app.

## Stack

Next.js 16 (App Router, Turbopack dev) · React 19 · TypeScript (strict, `noUncheckedIndexedAccess`, `checkJs`, `verbatimModuleSyntax`) · Tailwind v4 · shadcn/ui · Supabase (auth + data) · Prisma 6 · SWR · Zod · `@t3-oss/env-nextjs` for env validation.

Bootstrapped from `create-t3-app`. Package manager is **pnpm@10.10.0** — always use `pnpm`, not npm/yarn.

## Commands

```bash
pnpm dev              # next dev --turbo
pnpm build            # next build
pnpm check            # lint + typecheck (CI gate)
pnpm typecheck        # tsc --noEmit
pnpm lint             # next lint
pnpm lint:fix         # next lint --fix
pnpm format:write     # prettier --write
pnpm preview          # build + next start
pnpm db:push          # prisma db push (no migration)
pnpm db:generate      # prisma migrate dev
pnpm db:migrate       # prisma migrate deploy
pnpm db:studio        # prisma studio
./start-database.sh   # spin up local postgres via docker/podman
```

`postinstall` runs `prisma generate` automatically.

## Architecture

### Route groups

The App Router uses two top-level groups plus an `api/` tree:

- `src/app/(main)/` — public marketing + auth. Has its own `(home)` group with the landing page and an `auth/` subtree (login, signup, forgot-password, reset-password, confirm, callback, logout). Auth pages get their own layout with the Fraunces font and a split-screen image.
- `src/app/(app)/` — authenticated dashboard. Wrapped in `SidebarProvider` + `TooltipProvider` with the floating `AppSidebar`. Pages live under `dashboard/` (root, `leads/`, `account/`, `billing/`).
- `src/app/api/` — JSON route handlers. Currently `api/leads` and `api/clients`, both with `GET` + `POST`.

The root `src/app/layout.tsx` only loads Geist + global CSS; group layouts handle everything else.

### Auth (Supabase) — proxy + per-page checks

Three Supabase client constructors, picked by execution context:

- `src/lib/supabase/server.ts` — `createClient()` for Server Components, Route Handlers, and Server Actions (uses `next/headers` cookies).
- `src/lib/supabase/client.ts` — `createClient()` for browser/client components.
- `src/lib/supabase/middleware.ts` — `updateSession()` refreshes the Supabase session cookie and redirects unauthenticated traffic away from any path matching `PROTECTED_PREFIXES` (currently `/dashboard`).

**Route protection runs via `src/proxy.ts` (Next 16's renamed middleware).** `proxy.ts` re-exports `updateSession` against a matcher that excludes `_next/*` and common static assets, so the whole `/dashboard/*` subtree is gated centrally — by the time a `/dashboard/*` page renders, the user is authenticated. **Don't add a redundant `redirect("/auth/login")` check at the top of each page.** If a server component or route handler needs the authed user *data* (e.g. to scope a Prisma query by `userId`), call **`getCurrentUser()`** from `@/lib/supabase/server` — it's a `cache()`-wrapped wrapper around `supabase.auth.getUser()` so N calls within one render collapse to one auth RTT. Reach for `createClient()` directly only when you need the supabase client itself (auth mutations like `signOut`, or follow-up Supabase reads/writes); it's also `cache()`-wrapped, so repeated calls in one request share one instance and one cookie read.

Auth mutations are **server actions colocated as `actions.ts`** next to each route (`login/actions.ts`, `signup/actions.ts`, etc.). Forms use `useActionState`. OAuth (Google) goes through `(main)/auth/callback/route.ts` which exchanges the code for a session.

### Data layer

Prisma is the primary data layer for application tables; Supabase is auth + a thin profile fetch.

- **Prisma client lives at `@/server/db`** (a global singleton with dev-mode query logging). The generated client output is **`./generated/prisma/`** with the import path `@generated/prisma/client` — there's a tsconfig alias `@generated/*` → `./generated/*`, and `generated/` is in `tsconfig.exclude`.
- **`prisma/schema.prisma` uses `multiSchema`** across `public` (app tables) and `auth` (Supabase-managed). The `auth.users` table and friends are introspected and **must not be modified** — everything below the `/// DO NOT TOUCH TABLES BELOW` marker is owned by Supabase.
- **App models in `public`:**
  - `Lead` (`leads`) — has `userId` FK to `auth.users`, `status: LeadStatus`, optional `totalCents` + `currency`, `archivedAt` for soft-delete.
  - `Client` (`clients`) — has `userId` FK to `auth.users`, unique on `(userId, name)`. The unique index is what lets the `POST /api/clients` upsert work idempotently.
  - `LeadClient` (`lead_clients`) — M:N join, composite PK `(leadId, clientId)`.
  - `Profile` (`profiles`) — 1:1 with `auth.users` via shared id, fields `fullName`, `avatarUrl`. Read both server-side and client-side via the SWR hook in `src/lib/profile/use-profile.ts`.
- **`LeadStatus` enum has 7 stages** (declared in this order): `new`, `pending_payment`, `awaiting_reply`, `in_communication`, `booking`, `on_hold`, `closed`. Default is `new`.
- **Profile writes** still go through Supabase server actions (`src/lib/profile/actions.ts`) which `revalidatePath` after mutating. Lead/Client writes go through the JSON API.

### JSON API conventions

Both `api/leads/route.ts` and `api/clients/route.ts` follow the same shape — match it for new routes:

1. `await createClient()` from `@/lib/supabase/server`, call `supabase.auth.getUser()`, return `401 { error: "unauthorized" }` if no user.
2. Parse JSON in a try/catch → `400 { error: "invalid_json" }` on failure.
3. Validate body with a Zod `safeParse` → `400 { error: "invalid_body", issues: parsed.error.flatten() }`. Field-level issues are returned so the client can highlight which input broke.
4. **Ownership check before any cross-resource write.** `POST /api/leads` counts clients matching `{ id IN ids, userId: user.id }` and returns `404 { error: "client_not_found" }` if any aren't owned — never trust ids from the body without checking `userId` membership.
5. Always scope queries with `where: { userId: user.id }`. The DB indexes are built around `(userId, …)` for this reason.
6. On success: return the resource shape the UI consumes. Both routes flatten the nested join (`{ client: {...} }[]` → `Client[]`) before returning, so consumers never see `LeadClient` rows.
7. Catch unknown errors with `console.error(...)` + `500 { error: "internal_error" }`.

**Idempotency tip:** `POST /api/clients` upserts on the `(userId, name)` unique key. The `AddLeadDialog` relies on that — it `Promise.allSettled`s a row-per-client upsert in parallel, then sends the resulting ids to `POST /api/leads`. If you add similar "create N children then a parent" flows, keep child writes idempotent so retries are safe.

### Client-side data

Client-side reads use SWR keyed by the API path:

- `src/lib/leads/use-leads.ts` default-exports `useLeads()` keyed on `"/api/leads"`. The fetcher and `createLead` mutation both use `axios` (see the HTTP client convention below); after a successful POST, `createLead` calls `mutate()` to revalidate.
- `src/lib/profile/use-profile.ts` mirrors this for `/api/profile` style reads.

Domain types live alongside the hooks (`src/lib/leads/types.ts`). These types are the contract the API routes flatten *into*, not Prisma's generated types — keep them in sync manually when you change the schema.

### UI

- shadcn/ui configured with `style: "radix-nova"`, base color `neutral`, icons from `lucide-react`. Components live in `src/components/ui/`. A `@magicui` registry is also configured.
- **Tailwind v4 with CSS-first config** — there is no `tailwind.config.js`. Theme tokens (CSS variables for colors, fonts, sidebar palette, radius) live in `src/styles/globals.css` under `@theme` / `@theme inline`. `components.json` intentionally leaves `tailwind.config: ""`.
- Path aliases: **`@/*` → `./src/*`** and **`@generated/*` → `./generated/*`**.
- Utility: `cn()` from `@/lib/utils` (clsx + tailwind-merge). Use it for any conditional/merged className.

### App-specific components

- `src/components/app/app-sidebar.tsx` is a **Server Component** that fetches the user + profile, then renders `app-sidebar-client.tsx` (the `"use client"` interactive shell with nav, active state, and the user-menu dropdown). This split is intentional — see "Conventions" below.

## Conventions

**Server vs. client split.** When a component renders user/DB data *and* needs interactivity, default to a Server Component shell that does the data fetch and renders a `"use client"` child for the interactive subtree. Do not mark the whole component `"use client"` if only part of it needs it. For first-paint data, prefer server-side `createClient()` (`src/lib/supabase/server.ts`) over the client SWR hook.

**HTTP client.** Use `axios` for all client-side HTTP requests against our own API routes — SWR fetchers, button click handlers, anything in `"use client"` code. Don't use the native `fetch` API. Axios parses JSON automatically, throws on non-2xx so error handling collapses into a single `catch`, and gives one place to add interceptors/retries later. `import axios from "axios"`. (Supabase reads from the browser still go through the Supabase JS client, and writes to the user's own profile still go through server actions — axios is specifically for hitting our `/api/*` routes from the browser.)

**Sidebar primitives.** Inside the shadcn `Sidebar`, structure interactive rows as `SidebarMenu > SidebarMenuItem > SidebarMenuButton` rather than raw `<button>`/`<a>`. For dropdown triggers inside the sidebar, use `<DropdownMenuTrigger asChild><SidebarMenuButton>…</SidebarMenuButton></DropdownMenuTrigger>` (do not pass `tooltip` to a `SidebarMenuButton` wrapped in `asChild` — it breaks pass-through). For nav links, use `<SidebarMenuButton asChild><Link …></SidebarMenuButton>`. Use the `size` prop (`sm` / `default` / `lg`) instead of hand-rolling heights.

**Env vars** must be added to `src/env.js` (Zod-validated via `@t3-oss/env-nextjs`). Currently: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`. Use `SKIP_ENV_VALIDATION=1` only for Docker builds.

**Type imports** must use inline `type` modifier (`import { type Foo }`) — ESLint's `consistent-type-imports` is on with `fixStyle: "inline-type-imports"`, and `verbatimModuleSyntax` is enabled so missing the modifier will also fail at compile time.
