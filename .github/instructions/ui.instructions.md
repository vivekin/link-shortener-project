---
description: UI rules for this app. All UI must be built with shadcn/ui components. Use when creating or editing pages, layouts, or components.
applyTo: "app/**/*.{ts,tsx,css},components/**/*.{ts,tsx},lib/utils.ts"
---

# UI Guidelines

## Golden rule

**All UI in this app is built with shadcn/ui components. Do not create custom components unless it is absolutely necessary.**

Before writing any markup, work through this order:

1. Use an installed component from [components/ui](../../components/ui).
2. If it is not installed, add it with the shadcn CLI (see below).
3. If no single component fits, **compose** several shadcn components (e.g. a settings page is `Tabs` + `Card` + `Field`s).
4. Only if none of the above works, create a custom component. Keep it minimal and build it from shadcn primitives, and say why in your response.

Never hand-write a styled `div`/`span`/`button`/`input`/`hr` when a shadcn component exists (`Button`, `Input`, `Card`, `Badge`, `Alert`, `Separator`, `Skeleton`, `Empty`, `Table`, ...).

Third-party auth UI (Clerk's `SignInButton`, `SignUpButton`, `UserButton`, `Show`) is allowed. Wrap or style its triggers with shadcn components (e.g. `<SignUpButton><Button>Sign Up</Button></SignUpButton>`) rather than raw `<button>` elements with ad-hoc classes.

## Source of truth: the shadcn skill

The shadcn skill lives at [.agents/skills/shadcn/SKILL.md](../../.agents/skills/shadcn/SKILL.md). **Read it, and the relevant file in its `rules/` folder, before writing or changing UI.** Do not rely on memory; shadcn changes often.

- [rules/styling.md](../../.agents/skills/shadcn/rules/styling.md): semantic colors, `gap-*` not `space-*`, `size-*`, `cn()`, no manual `dark:` colors or `z-index`.
- [rules/forms.md](../../.agents/skills/shadcn/rules/forms.md): `FieldGroup` + `Field`, `InputGroup`, validation states.
- [rules/composition.md](../../.agents/skills/shadcn/rules/composition.md): Groups, overlays need titles, full `Card` composition, `Alert`, `Empty`, `Skeleton`, `Badge`, loading buttons.
- [rules/icons.md](../../.agents/skills/shadcn/rules/icons.md): `data-icon`, no sizing classes on icons.
- [rules/base-vs-radix.md](../../.agents/skills/shadcn/rules/base-vs-radix.md): API differences for this project's primitive library (see below).

## Project configuration (from [components.json](../../components.json))

| Setting | Value | Consequence |
| --- | --- | --- |
| Style | `base-nova` | Primitives come from **Base UI** (`@base-ui/react`), **not Radix**. |
| RSC | `true` | Components using hooks, state, or event handlers need `"use client"`. |
| Tailwind | v4, CSS file [app/globals.css](../../app/globals.css) | Edit theme variables there; never create another global CSS file or a `tailwind.config`. |
| Icons | `lucide` | Import from `lucide-react`. |
| Aliases | `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks` | Always import via aliases, never relative paths into `components/ui`. |

Because the base is **Base UI**:

- Custom triggers use `render`, **not `asChild`**: `<DialogTrigger render={<Button />}>Open</DialogTrigger>`.
- When `render` produces a non-button element, add `nativeButton={false}`: `<Button render={<a href="/x" />} nativeButton={false}>`. For navigation, prefer `render={<Link href="/x" />}` with `next/link`.
- `Select` needs an `items` prop (placeholder is a `{ value: null }` item), `ToggleGroup` uses `multiple` and array `defaultValue`, `Accordion` has no `type` prop, `Slider` takes a number for a single thumb. Details are in `base-vs-radix.md`.
- Toasts use the shadcn `toast` component (`toast.add()`), not `sonner`. Confirm with the skill before adding.

## Workflow when adding or changing UI

Run CLI commands with `npx shadcn@latest` (the project uses npm).

1. Check what is installed: list [components/ui](../../components/ui) or run `npx shadcn@latest info`. Do not import components that have not been added; do not re-add ones that exist.
2. Find a component: `npx shadcn@latest search @shadcn -q "<term>"`.
3. **Read the current docs and examples before using a component:** `npx shadcn@latest docs <component>`, then fetch the URLs it prints.
4. Add it: `npx shadcn@latest add <component>`. Preview first with `--dry-run` / `--diff`. Never use `--overwrite` without the user's approval.
5. Review the added files: check imports, composition, and the rules above. Fix problems before moving on.
6. Add components only from the `@shadcn` registry unless the user names another registry. Never guess a registry.

## Rules for components in `components/ui`

- These files are shadcn-generated source. **Do not hand-write new files there**; add them via the CLI.
- Change appearance through variants (`variant`, `size`) first, then the theme variables in `app/globals.css`. Edit a component's source only for a project-wide change, not for one-off styling.
- Custom (non-shadcn) components, if truly necessary, go in `components/`, **not** `components/ui`.

## Styling quick rules

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`). Never use raw colors like `bg-purple-700` or `text-blue-500`.
- `className` is for layout (margin, width, flex, grid), not for restyling a component's colors or typography.
- Spacing: `flex flex-col gap-4`, never `space-x-*` / `space-y-*`.
- Equal width and height: `size-10`, not `w-10 h-10`.
- Merge classes with `cn()`; avoid template-literal ternaries.
- Prefer built-in variants (`variant="outline"`, `size="sm"`) over custom classes.
- Support light and dark mode through the theme tokens only, with no `dark:` color overrides.

## Common patterns

```tsx
// Form
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="url">URL</FieldLabel>
    <Input id="url" />
  </Field>
</FieldGroup>

// Invalid field: data-invalid on Field, aria-invalid on the control
<Field data-invalid>
  <FieldLabel htmlFor="url">URL</FieldLabel>
  <Input id="url" aria-invalid />
  <FieldDescription>Enter a valid URL.</FieldDescription>
</Field>

// Button with icon (no size classes on the icon)
<Button>
  <LinkIcon data-icon="inline-start" />
  Shorten
</Button>

// Loading button: Button has no isLoading prop
<Button disabled>
  <Spinner data-icon="inline-start" />
  Shortening
</Button>

// Link styled as a button (Base UI)
<Button render={<Link href="/dashboard" />} nativeButton={false}>
  Dashboard
</Button>
```

## Checklist before finishing

- [ ] Every UI element is a shadcn component or a composition of them. No raw styled `div`/`button`/`input`.
- [ ] No custom components were created, or each one is justified and built from shadcn primitives.
- [ ] Docs were checked with `npx shadcn@latest docs` for each component used.
- [ ] Base UI APIs used (`render`, `items`, `multiple`), not Radix ones (`asChild`, `type="single"`).
- [ ] Only semantic color tokens, `gap-*`, `size-*`, and `cn()` used.
- [ ] Icons come from `lucide-react` and use `data-icon` inside buttons.
- [ ] `Dialog`/`Sheet`/`Drawer` have a title; `Avatar` has a fallback; `Card` uses its full composition.
- [ ] `"use client"` is added only where hooks or event handlers require it.
- [ ] `npm run lint` passes.
