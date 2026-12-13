---
description: Data mutation rules for this app. Mutations (insert/update/delete) happen only in Server Actions with strictly typed, Zod-validated arguments, called from Client Components, which delegate to helper functions in /data that wrap Drizzle queries. Use when creating or changing forms, buttons, or any write to the database.
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,db/**/*.ts"
---

# Data Mutations

Reads are covered by [data-fetching.instructions.md](./data-fetching.instructions.md). Auth rules in [auth.instructions.md](./auth.instructions.md) also apply.

## Non-negotiable rules

- **All data mutations (insert/update/delete) go through Server Actions.** No API routes, no route handlers, no client-side database access, and no mutations inside Server Components or during render.
- **Server Actions are called from Client Components** (`"use client"`), for example from a form `onSubmit` handler or a button `onClick`, usually inside `useTransition`.
- **Server Actions must never touch the database directly.** No `db` import from [db/index.ts](../../db/index.ts), no `db.insert()` / `db.update()` / `db.delete()`, no table imports from [db/schema.ts](../../db/schema.ts), no `drizzle-orm` operators, no `sql` template tags, and no raw SQL strings. Actions call a helper in `/data` instead.
- **Helpers in [data/](../../data) are the only place that talks to the database.** Each helper wraps Drizzle ORM queries (`insert`, `update`, `delete`) and is the same layer used for reads.
- **Every argument passed to a Server Action must have a strict, explicit TypeScript type. Never use `FormData`** (or `any`, `unknown`, `object`, `Record<string, any>`) as an action parameter type. Do not use `<form action={serverAction}>` with a `FormData` signature; collect values in the Client Component and call the action with a typed object.
- **All data passed to a Server Action must be validated with Zod** inside the action, before any other logic. Server Actions are public HTTP endpoints; the TypeScript type alone does not protect against hostile input.

## Structure

- Put actions in an `actions.ts` file colocated with the route or feature that uses it (for example `app/dashboard/actions.ts`), starting with `"use server"`. Export only async functions from that file (plus nothing else that is not an action).
- Define the Zod schema next to the action (or in a shared `schemas.ts` if reused by the client form) and derive the argument type from it with `z.infer`. This keeps the type and the validation in sync.
- Name actions after the mutation: `createLink`, `updateLink`, `deleteLink`. One action per mutation; named exports only.
- Helpers in `/data` are named for the write they perform (`insertLink`, `updateLinkById`, `deleteLinkById`), take explicit typed parameters (use `typeof table.$inferInsert` for inserts), and contain only query logic. They do not validate request data, call Clerk, or import `next/*`.

## Action flow

Every Server Action follows this order:

1. **Validate** the argument with `schema.safeParse(input)`. On failure, return an error result; do not throw raw Zod errors to the client.
2. **Authenticate** with Clerk server-side (`await auth()`), and return an error if there is no `userId`. Never accept `userId` as an argument from the client.
3. **Authorize**: mutations on user-owned rows must filter by `userId` (pass it to the helper, which includes it in the `where` clause) so a user can never modify another user's records.
4. **Mutate** by calling a `/data` helper with the validated data only (use `parsed.data`, never the raw input).
5. **Revalidate** affected pages (`revalidatePath` / the Next.js 16 equivalent) after a successful write. Read the matching guide in `node_modules/next/dist/docs/` first, since this Next.js version has breaking changes.
6. **Return** a typed, serializable result such as `{ success: true, data } | { success: false, error: string }`. Prefer returning errors over throwing for expected failures.

```ts
// app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { insertLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(3).max(32).regex(/^[a-zA-Z0-9-_]+$/),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: "Invalid input" };
  }

  const { userId } = await auth();
  if (!userId) {
    return { success: false as const, error: "Unauthorized" };
  }

  const link = await insertLink({ ...parsed.data, userId });
  revalidatePath("/dashboard");

  return { success: true as const, data: link };
}
```

```ts
// data/links.ts
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export async function insertLink(values: typeof linksTable.$inferInsert) {
  const [link] = await db.insert(linksTable).values(values).returning();
  return link;
}
```

```tsx
// app/dashboard/create-link-form.tsx
"use client";

import { useTransition } from "react";
import { createLink } from "./actions";

export function CreateLinkForm() {
  const [isPending, startTransition] = useTransition();

  function onSubmit(values: { url: string; slug: string }) {
    startTransition(async () => {
      const result = await createLink(values);
      // handle result.success / result.error
    });
  }

  return /* shadcn form that calls onSubmit with typed values */;
}
```

(`linksTable` is illustrative; it does not exist in [db/schema.ts](../../db/schema.ts) until it is added.)

## Dependencies

- Zod is the only validation library. Import from `zod`. If it is not yet listed in `package.json` dependencies, add it with `npm install zod` before using it.

## Checklist before finishing

- [ ] Every write to the database is a helper in `/data`, called from a Server Action.
- [ ] No `db`, `drizzle-orm`, schema table imports, or SQL in any Server Action file or component.
- [ ] Server Actions are invoked from Client Components, not from Server Components, route handlers, or API routes.
- [ ] No action parameter is typed `FormData`, `any`, or `unknown`; parameter types are derived from Zod schemas via `z.infer`.
- [ ] Input is validated with `safeParse` first, and only `parsed.data` is used afterwards.
- [ ] `userId` comes from Clerk `auth()`, never from the client, and user-owned writes are scoped by it.
- [ ] Affected pages are revalidated and the action returns a typed result.
- [ ] `npm run lint` passes.
