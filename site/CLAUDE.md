# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Clearwork — a client-management SaaS for solo creative freelancers (the "we never touch your money" wedge via Stripe Connect). The product PRD lives one level up at `../PRD.MD` and is the source of truth for scope/intent; this `site/` directory is the Next.js app.

## Stack

Next.js 16 (App Router, Turbopack dev) · React 19 · TypeScript (strict, `noUncheckedIndexedAccess`, `checkJs`) · Tailwind v4 · shadcn/ui · Supabase (auth + data) · Prisma 6 (scaffolded, see caveats) · SWR · `@t3-oss/env-nextjs` for env validation.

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

The App Router uses two top-level groups:

- `src/app/(main)/` — public marketing + auth. Has its own `(home)` group with the landing page and an `auth/` subtree (login, signup, forgot-password, reset-password, confirm, callback, logout). Auth pages get their own layout with the Fraunces font and a split-screen image.
- `src/app/(app)/` — authenticated dashboard. Wrapped in `SidebarProvider` + `TooltipProvider` with the floating `AppSidebar`. All current pages live under `dashboard/` (projects, account, billing).

The root `src/app/layout.tsx` only loads Geist + global CSS; group layouts handle everything else.

### Auth (Supabase)

Three Supabase client constructors, picked by execution context:

- `src/lib/supabase/server.ts` — `createClient()` for Server Components and Server Actions (uses `next/headers` cookies).
- `src/lib/supabase/client.ts` — `createClient()` for browser/client components.
- `src/lib/supabase/middleware.ts` — `updateSession()` for Next middleware to refresh sessions and redirect unauthenticated traffic away from `/dashboard/*`.

**Caveat: there is no root `middleware.ts`.** `updateSession` is exported but not wired up, so route protection currently relies on per-page server checks (e.g., `(main)/auth/reset-password/page.tsx` calls `supabase.auth.getUser()` and redirects). The `(app)` layout does **not** currently gate access. If you add auth-gated routes, either add a root `middleware.ts` that calls `updateSession` or add an explicit `getUser()` check in the relevant server component.

Auth mutations are **server actions colocated as `actions.ts`** next to each route (`login/actions.ts`, `signup/actions.ts`, etc.). Forms use `useActionState`. OAuth (Google) goes through `(main)/auth/callback/route.ts` which exchanges the code for a session.

### Data layer

There are two paths and they don't overlap yet:

1. **Supabase tables** — actively used. The `profiles` table (columns include `full_name`, `avatar_url`, keyed by user `id`) is read both server-side (e.g., `components/app/app-sidebar.tsx`) and client-side via the SWR hook in `src/lib/profile/use-profile.ts`. Writes go through server actions like `src/lib/profile/actions.ts` which `revalidatePath` after mutating.

2. **Prisma** — scaffolded but unused. `prisma/schema.prisma` declares the datasource only (no models). `src/server/db.ts` exports a singleton `db` client but nothing imports it yet. The Prisma client is generated to **`generated/prisma/`** (not `node_modules/@prisma/client`), so imports look like `from "../../generated/prisma"`. The `generated/` folder is in `tsconfig.exclude`.

### UI

- shadcn/ui configured with `style: "radix-nova"`, base color `neutral`, icons from `lucide-react`. Components live in `src/components/ui/`. A `@magicui` registry is also configured.
- **Tailwind v4 with CSS-first config** — there is no `tailwind.config.js`. Theme tokens (CSS variables for colors, fonts, sidebar palette, radius) live in `src/styles/globals.css` under `@theme` / `@theme inline`. `components.json` intentionally leaves `tailwind.config: ""`.
- Path alias: **`@/*` → `./src/*`**.
- Utility: `cn()` from `@/lib/utils` (clsx + tailwind-merge). Use it for any conditional/merged className.

### App-specific components

- `src/components/app/app-sidebar.tsx` is a **Server Component** that fetches the user + profile, then renders `app-sidebar-client.tsx` (the `"use client"` interactive shell with nav, active state, and the user-menu dropdown). This split is intentional — see "Conventions" below.

## Conventions

**Server vs. client split.** When a component renders user/DB data *and* needs interactivity, default to a Server Component shell that does the data fetch and renders a `"use client"` child for the interactive subtree. Do not mark the whole component `"use client"` if only part of it needs it. For first-paint data, prefer server-side `createClient()` (`src/lib/supabase/server.ts`) over the client SWR hook (`useProfile`).

**Sidebar primitives.** Inside the shadcn `Sidebar`, structure interactive rows as `SidebarMenu > SidebarMenuItem > SidebarMenuButton` rather than raw `<button>`/`<a>`. For dropdown triggers inside the sidebar, use `<DropdownMenuTrigger asChild><SidebarMenuButton>…</SidebarMenuButton></DropdownMenuTrigger>` (do not pass `tooltip` to a `SidebarMenuButton` wrapped in `asChild` — it breaks pass-through). For nav links, use `<SidebarMenuButton asChild><Link …></SidebarMenuButton>`. Use the `size` prop (`sm` / `default` / `lg`) instead of hand-rolling heights.

**Env vars** must be added to `src/env.js` (Zod-validated via `@t3-oss/env-nextjs`). Currently: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`. Use `SKIP_ENV_VALIDATION=1` only for Docker builds.

**Type imports** must use inline `type` modifier (`import { type Foo }`) — ESLint's `consistent-type-imports` is on with `fixStyle: "inline-type-imports"`.
