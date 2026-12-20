# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Foundation

## Current Goal

- `01-design-system` is done. Awaiting the next feature spec.

## Completed

- `01-design-system`: shadcn/ui configured (`components.json`); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added to `components/ui/`; `lucide-react` installed; `cn()` in `lib/utils.ts`; dark theme tokens in `app/globals.css`.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- Add unresolved product or implementation questions here.

## Architecture Decisions

- shadcn/ui uses the `base-nova` style (CLI default), so primitives are built on Base UI, not Radix. Compose triggers with the `render` prop, not `asChild`.
- `cn()` comes from shadcn's `cn` package (replaces `clsx` + `tailwind-merge`). Generated components import it from `cn` directly; app code imports it from `@/lib/utils`.
- Theme is dark only: `:root` holds the dark tokens, and `<html>` carries the `dark` class so `dark:` variants in the primitives apply.
- `bg-base` is a custom `@utility`, not a `--color-base` theme color, which would collide with the `text-base` font-size class. So `bg-base` has no opacity modifiers, and there is no `text-base`/`border-base` color.
- The generated primitives keep their default radii. Apply the `ui-context.md` radius scale (`rounded-2xl` cards, `rounded-3xl` dialogs) through `className` in app-level components.

## Session Notes

- Add context needed to resume work in the next session.
