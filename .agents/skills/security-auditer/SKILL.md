---
name: security-auditer
description: Audits the entire codebase for security vulnerabilities and fixes each finding with parallel security-issue-fixer sub-agents. Use when the user asks for a security audit, security review, vulnerability scan, or to analyze the code base for security issues.
---

# Security Auditer

Scan the whole codebase, collect every security issue, then fix each issue with its own `security-issue-fixer` sub-agent, all running in parallel.

## Workflow

### 1. Scan the entire codebase

Cover everything that ships or configures the app: `app/`, `components/`, `data/`, `db/`, `lib/`, middleware/proxy files, `next.config.*`, `drizzle.config.*`, `package.json`, environment handling, and any API/route handlers. Skip `node_modules/`, `.next/`, and lockfile contents (but do check dependencies for known-vulnerable versions via `package.json`).

Look for, at minimum:

- **Authentication/authorization**: routes, Server Actions, or `/data` helpers that do not verify the Clerk user server-side; missing ownership checks (IDOR) on reads, updates, or deletes; non-Clerk auth logic.
- **Input validation**: Server Actions or route handlers accepting unvalidated input (Zod required); unsafe URL schemes (`javascript:`, `data:`) or open redirects in link creation/redirect logic.
- **Injection**: raw SQL or string-built queries bypassing Drizzle parameterization; XSS via `dangerouslySetInnerHTML` or unescaped output.
- **Secrets and data exposure**: hardcoded keys, committed `.env` files, secrets in client bundles (`NEXT_PUBLIC_*` misuse), sensitive data in logs or error messages.
- **Abuse/DoS**: missing rate limiting, unbounded inputs, enumerable or predictable short codes.
- **Config and headers**: missing security headers, permissive CORS, insecure cookies, verbose errors in production.
- **Dependencies**: outdated or known-vulnerable packages (optionally run `npm audit`).

Read the code for real; do not report speculative issues. Confirm each finding in the source before listing it.

### 2. Build the issue list

Produce a list where each entry has:

- **Title** (one line)
- **Severity** (Critical / High / Medium / Low)
- **Location** (file links and line numbers)
- **Description and impact** (what is wrong, how it could be exploited)
- **Suggested fix direction**

Deduplicate: one entry per distinct root cause. If two findings would require editing the same code, merge them into one entry so parallel agents do not conflict. Show the list to the user briefly (a table is fine). If no issues are found, say so and stop.

### 3. Fix each issue with a parallel sub-agent

For every issue in the list, launch one `security-issue-fixer` sub-agent (agent type `security-issue-fixer`) using the task tool. Launch **all of them in a single response so they run in parallel** (mode `background`), and leave `model`, `reasoning_effort`, and `context_tier` unset.

Each prompt must be self-contained and include: the issue title, severity, locations, description, impact, suggested fix direction, and an instruction to fix only that issue and report back in its standard format. Do not tell it to touch other issues.

After launching, wait for the completion notifications; do not poll or duplicate their work. Then read each agent's result once.

### 4. Verify and report

After all agents finish:

- Run the project's lint, type-check, and build (e.g. `npm run lint`, `npm run build`) once to confirm the combined changes work together; fix or re-dispatch only if parallel edits conflicted.
- Report concisely: a table of issues with severity, status (fixed / not confirmed / needs follow-up), and files changed, plus any follow-ups the sub-agents flagged.

## Rules

- Never commit secrets, and never print secret values in the report.
- Do not weaken existing security controls to make anything pass.
- Do not make changes beyond what the sub-agents' fixes require.
