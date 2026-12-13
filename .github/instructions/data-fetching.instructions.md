---
description: Data fetching rules for this app. Server Components fetch data only through helper functions in /data that wrap Drizzle queries. Use when reading from the database or creating pages that display data.
applyTo: "app/**/*.{ts,tsx},data/**/*.ts,db/**/*.ts"
---

# Data Fetching

## Non-negotiable rules

- **All data fetching is done in Server Components**, by calling helper functions that live in the [data/](../../data) directory at the project root. Do not fetch data in Client Components (no `useEffect` fetching, no client-side Drizzle, no ad-hoc API routes just to feed a page).
- **Helper functions in `/data` are the only place that talks to the database.** Each helper wraps one or more Drizzle ORM queries and returns plain, typed data.
- **Never use Drizzle or raw SQL directly in Server Components** (or any file under `app/`, `components/`). This means no `db` import from [db/index.ts](../../db/index.ts), no `db.select()` / `db.query`, no table imports from [db/schema.ts](../../db/schema.ts) for querying, no `drizzle-orm` operators (`eq`, `and`, ...) and no `sql` template tags in those files. Server Components import and call a `/data` helper instead.
- **No raw SQL strings anywhere.** Use Drizzle's query builder. If something truly cannot be expressed with it, ask first; do not work around it inside a Server Component.

## Structure

- One file per domain, named after it: `data/links.ts`, `data/users.ts`, etc. Import via the `@/data/...` alias.
- Export small, single-purpose, named async functions (for example `getLinksByUserId`, `getLinkBySlug`). No default exports, no classes.
- Give every helper explicit parameter types and a return type inferred from the schema (`typeof table.$inferSelect`) rather than hand-written duplicates. Return only the columns the caller needs.
- Helpers contain query logic only: no JSX, no `next/*` UI imports, no reading of request data. Keep Clerk calls (`auth()`) in the Server Component or a calling layer, then pass `userId` in as an argument.

```ts
// data/links.ts
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function getLinksByUserId(userId: string) {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from "@clerk/nextjs/server";
import { getLinksByUserId } from "@/data/links";

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);

  return /* render links with shadcn components */;
}
```

(`linksTable` above is illustrative; it does not exist in [db/schema.ts](../../db/schema.ts) until it is added.)

## User-owned data

These rules extend [auth.instructions.md](./auth.instructions.md).

- Every helper that reads user-owned data (for example shortened links) **must take `userId` as a parameter and filter by it** in the query. A helper must never return another user's records.
- The `userId` comes from server-side Clerk `auth()` in the calling Server Component. Never take it from props supplied by the client, search params, or a request body.
- Data meant to be public (for example resolving a short link slug to its target URL) gets its own clearly named helper (`getLinkBySlug`) that returns only the fields needed for that purpose.

## Behavior

- Fetch in parallel with `Promise.all` when queries are independent; avoid sequential awaits that create waterfalls.
- Wrap slow, data-dependent parts of a page in `<Suspense>` with a shadcn `Skeleton` fallback.
- Do not cache user-scoped data in a shared cache. See [caching-auth.md](../../.agents/skills/clerk-nextjs-patterns/references/caching-auth.md).
- This is Next.js 16 with breaking changes. Before using caching, `use cache`, or other data APIs, read the matching guide in `node_modules/next/dist/docs/`.
- Mutations (insert/update/delete) are out of scope here. They go through Server Actions that also call helpers in `/data`, never Drizzle directly in the action or component.

## Checklist before finishing

- [ ] Every database read is a helper in `/data`, called from a Server Component.
- [ ] No `db`, `drizzle-orm`, schema table imports, or SQL in any file under `app/` or `components/`.
- [ ] No data fetching in Client Components.
- [ ] User-owned data helpers take `userId` and filter by it; `userId` comes from `auth()`.
- [ ] Helpers have explicit types and return only what the caller needs.
- [ ] `npm run lint` passes.
