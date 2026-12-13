---
description: Authentication rules for this app. Clerk is the only auth solution; all auth UI and auth logic must go through Clerk.
applyTo: "**/*.{ts,tsx}"
---

# Authentication (Clerk only)

## Non-negotiable rules

- **Clerk is the only way auth is handled in this app.** Do not add or suggest any other auth approach: no NextAuth/Auth.js, Better Auth, Lucia, Supabase/Firebase auth, custom JWT/session/cookie code, hand-rolled login/signup forms, password handling, or OAuth flows.
- **All auth-related UI must be Clerk components.** Sign-in, sign-up, user menu/profile, sign-out, and signed-in/signed-out conditional rendering use Clerk's prebuilt components (`<SignIn />`, `<SignUp />`, `<SignInButton />`, `<SignUpButton />`, `<UserButton />`, `<UserProfile />`, `<Show>`, etc.). Never build custom auth forms or custom user/profile menus.
- Styling of Clerk components goes through Clerk's own customization (`appearance` prop / theming). Shadcn/ui components may sit next to Clerk components or be used as the child of `<SignInButton>` / `<SignUpButton>`, but must not replace them with custom auth logic.

## Required: consult the Clerk skill first

Any time Clerk-related code needs to be generated or changed in this app (setup, middleware/proxy, route protection, Server Actions, API routes, caching, tokens, webhooks, UI), **read and follow the `clerk-nextjs-patterns` skill before writing code**:

- Skill entry point: [.agents/skills/clerk-nextjs-patterns/SKILL.md](../../.agents/skills/clerk-nextjs-patterns/SKILL.md)
- Topic references (open the one that matches the task):
  - [server-vs-client.md](../../.agents/skills/clerk-nextjs-patterns/references/server-vs-client.md): `await auth()` vs hooks
  - [middleware-strategies.md](../../.agents/skills/clerk-nextjs-patterns/references/middleware-strategies.md): protecting routes
  - [server-actions.md](../../.agents/skills/clerk-nextjs-patterns/references/server-actions.md): protecting mutations
  - [api-routes.md](../../.agents/skills/clerk-nextjs-patterns/references/api-routes.md): 401 vs 403
  - [caching-auth.md](../../.agents/skills/clerk-nextjs-patterns/references/caching-auth.md): user-scoped caching
- Do not write Clerk code from memory. The installed SDK (`@clerk/nextjs` v7) and Next.js 16 differ from older patterns; the skill is the source of truth.

## Project conventions

- **Package:** `@clerk/nextjs` only. Env vars `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` live in `.env`. Never hard-code or log keys, and never commit them.
- **Provider:** `<ClerkProvider>` wraps the app in [app/layout.tsx](../../app/layout.tsx). Keep it there.
- **Proxy:** Next.js 16 uses [proxy.ts](../../proxy.ts) (not `middleware.ts`). Keep `clerkMiddleware()` bare in it. Do not add `createRouteMatcher` (deprecated in `@clerk/nextjs` 7).
- **Route protection:** call `await auth.protect()` inside each protected page, Route Handler, and Server Function. Do not rely on the proxy alone.
- **Server vs client:** Server code uses `await auth()` / `currentUser()` from `@clerk/nextjs/server` (always `await`). Client Components use hooks (`useAuth`, `useUser`, `useSession`) from `@clerk/nextjs`. Do not mix them.
- **Authorization checks:** always do them on the server (`auth()`, `has()`), never trust client-side checks alone. Return `401` when not signed in and `403` when signed in without permission.
- **Conditional UI:** use `<Show when="signed-in">` / `<Show when="signed-out">`. In Server Components, wrap auth-dependent UI in `<Suspense>`.
- **Sign-in / sign-up pages:** use Clerk's `<SignIn />` / `<SignUp />` components on catch-all routes (for example `app/sign-in/[[...sign-in]]/page.tsx`), wrapped in `<Suspense>`. Alternatively use the modal mode of `<SignInButton>` / `<SignUpButton>`.

## Data ownership

- The Clerk `userId` (a string such as `user_...`) is the only user identity in the app. Always take it from server-side `auth()`; never accept a user ID from the client, request body, or query string.
- Scope every database query for user-owned data (for example shortened links) by that `userId`, so users can only read or modify their own records.
- Do not store passwords, sessions, or tokens in the database. If user data must be mirrored into the database, sync it from Clerk (webhooks) and key it by the Clerk `userId`; Clerk remains the source of truth.
- The existing `usersTable` in [db/schema.ts](../../db/schema.ts) is a placeholder, not an auth table. Do not use it to authenticate anyone.
