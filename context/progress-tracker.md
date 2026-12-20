# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Editor and projects

## Current Goal

- `09-share-dialog` is done. Awaiting the next feature spec.

## Completed

- `01-design-system`: shadcn/ui configured (`components.json`); Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea added to `components/ui/`; `lucide-react` installed; `cn()` in `lib/utils.ts`; dark theme tokens in `app/globals.css`.
- `02-editor`: `EditorNavbar`, `ProjectSidebar` and the `EditorDialog` pattern in `components/editor/`. Mounted on `/editor` through `app/editor/layout.tsx` and `EditorShell`, which holds the sidebar state (closed by default). Build, type check and lint pass; sidebar open, close and tabs checked in headless Edge. `EditorDialog` is not used yet.

- `03-auth`: `ClerkProvider` in the root layout with the dark theme mapped to CSS variables (`lib/clerk-appearance.ts`); `/sign-in` and `/sign-up` with the two-panel `AuthLayout`; `proxy.ts` protects every other route; `/` redirects to `/editor` or `/sign-in`; `UserButton` in the editor navbar. Build and lint pass; signed-out redirects and both auth pages checked in headless Edge. Signed-in behaviour (redirect to `/editor`, `UserButton`) has not been tested.

- `04-project-dialogs`: `/editor` home screen; Create, Rename and Delete dialogs (`components/editor/project-dialogs.tsx`) driven by `hooks/use-project-dialogs.ts`; sidebar project lists with rename and delete on owned projects only; mobile backdrop scrim. Mock data in `lib/mock-projects.ts`; changes are in memory and reset on reload. Build, type check and lint pass; flows checked in headless Edge through a temporary public page, since removed.

- `05-prisma`: `Project` and `ProjectCollaborator` models in `prisma/models/project.prisma`; cached client in `lib/prisma.ts`; `init` migration applied. Build and lint pass; a count query on both tables ran through the direct `pg` adapter. The Accelerate branch has not been tested. The UI still uses mock data.

- `06-project-apis`: list and create in `app/api/projects/route.ts`; rename and delete (owner only) in `app/api/projects/[projectId]/route.ts`. `proxy.ts` now answers signed-out API requests with `401`. Build and lint pass; signed-out requests checked over HTTP, owner and non-owner cases by calling the handlers with a stubbed Clerk `auth()` against the real database. Not tested with a real signed-in session. The UI is not wired up.

- `07-wire-editor-home`: the sidebar and dialogs use the real API through `hooks/use-project-actions.ts`; lists are fetched server-side by `lib/project-data.ts`; `/editor/[projectId]` is a placeholder workspace. Mock data removed. Build and lint pass; flows checked in headless Edge with Clerk server auth stubbed. Not tested with a real signed-in session.

- `08-editor-workspace-shell`: `/editor/[roomId]` (replaces `[projectId]`) checks access on the server through `lib/project-access.ts` and shows `AccessDenied` for missing or unshared projects. Navbar has the project name, a Share button (no behaviour) and the AI sidebar toggle; canvas and AI chat are placeholders. From `lg` the sidebars are docked beside the framed canvas and open by default; below it they overlay and start closed. Sidebar projects now link to their workspace and the open one is highlighted. Build, type check and lint pass. Owner, collaborator, no-access and missing cases checked in headless Edge with the Clerk identity stubbed; not tested with a real signed-in session.

- `09-share-dialog`: the navbar Share button opens `components/editor/share-dialog.tsx`. Owners invite, remove and copy the project link; collaborators see the list only. API in `app/api/projects/[projectId]/collaborators/`; invite and remove are owner only. Names and avatars come from Clerk, matched on verified emails, with the email alone as fallback. No invitation email is sent. Build, type check and lint pass; API and dialog checked with the Clerk identity stubbed. The live Clerk user query ran but matched no one (test addresses), so names and avatars were checked with an injected profile.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- React hydration error #418 appeared twice in headless browser runs and could not be reproduced on demand. Its cause is unknown.

## Architecture Decisions

- shadcn/ui uses the `base-nova` style (CLI default), so primitives are built on Base UI, not Radix. Compose triggers with the `render` prop, not `asChild`.
- `cn()` comes from shadcn's `cn` package (replaces `clsx` + `tailwind-merge`). Generated components import it from `cn` directly; app code imports it from `@/lib/utils`.
- Theme is dark only: `:root` holds the dark tokens, and `<html>` carries the `dark` class so `dark:` variants in the primitives apply.
- `bg-base` is a custom `@utility`, not a `--color-base` theme color, which would collide with the `text-base` font-size class. So `bg-base` has no opacity modifiers, and there is no `text-base`/`border-base` color.
- The generated primitives keep their default radii. Apply the `ui-context.md` radius scale (`rounded-2xl` cards, `rounded-3xl` dialogs) through `className` in app-level components.

- Editor dialogs are built on `components/editor/editor-dialog.tsx`, not directly on the `ui/dialog` primitives.
- `ProjectSidebar` is `fixed` below the `h-14` navbar. Change its `top-16` offset if the navbar height changes.

- Route protection lives in `proxy.ts` as a public-path check (spec `03-auth`). Clerk deprecates `createRouteMatcher`, so it is not used. Future API routes and Server Actions should also check auth themselves.
- Auth page paths come from `lib/auth-routes.ts`, which reads `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `_SIGN_UP_URL` and falls back to `/sign-in` and `/sign-up`.

- `EditorShell` owns the project dialog state and renders the dialogs. Editor pages open Create through `useCreateProject()`.

- Prisma is pinned to 7 (8 is still a release candidate). `prisma7.config.ts` reads `.env.local` and uses the `prisma/` folder as a multi-file schema. The client is generated into `lib/generated/prisma` (gitignored), so run `npx prisma generate` after a fresh clone or schema change. Import `prisma` from `@/lib/prisma`.

- API errors use the shape `{ error }` from `lib/api-responses.ts`. `GET /api/projects` returns owned projects only, not ones shared with the user.

- A project ID is also its Liveblocks room ID (`<slug>-<suffix>`), so `POST /api/projects` accepts an optional `id` and returns `409` if it is taken. Renaming never changes the ID.
- The project lists are fetched in `app/editor/layout.tsx` (not the page), because the sidebar is shared by all editor pages. After a mutation, `router.refresh()` reloads them.
- Owner-only route handlers call `checkOwner` from `lib/project-owner.ts`. Collaborator emails are stored lowercased and compared case-insensitively.
- The editor home's layout lives in `app/editor/(home)/`. The workspace page renders `EditorShell` itself, after its access check, and passes `activeProject`. Server code gets the user and checks project access through `lib/project-access.ts`.

## Session Notes

- Add context needed to resume work in the next session.
