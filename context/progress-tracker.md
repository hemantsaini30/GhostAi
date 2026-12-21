# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Editor and projects

## Current Goal

- `19-presence-avatars-cursor` is built but has not been run in a browser. Template importing has not either. Resizing, node and edge labels, handles, arrows, node colors and undo/redo are still untested with Liveblocks.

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

- `10-liveblocks-setup`: `Presence` and `UserMeta` types in `liveblocks.config.ts`; cached node client and cursor color helper in `lib/liveblocks.ts`; `POST /api/liveblocks-auth` issues an access token for one project room. `@liveblocks/node` was not installed, so it was added. Build, type check and lint pass; the route was checked with Clerk, Prisma and the Liveblocks network calls stubbed. No request has reached the real Liveblocks service.

- `11-base-canvas`: the workspace page renders `components/editor/canvas.tsx` (Liveblocks room, loading and error states) around `canvas-flow.tsx` (React Flow synced with `useLiveblocksFlow`, loose connections, `fitView`, `MiniMap`, dot background). Shared types, `NODE_COLORS` and `NODE_SHAPES` are in `types/canvas.ts`. No custom node or edge rendering yet. The canvas placeholder was removed. Build and lint pass. Checked in headless Edge against the local Liveblocks dev server with auth stubbed: node sync, drag and connect between two sessions, the `403` error state and the slow-loading message. Not tested with the hosted Liveblocks service or a real signed-in session.

- `12-shape-panel`: `components/editor/shape-panel.tsx` is a bottom-center toolbar of six draggable shapes. The drag payload and default sizes are in `lib/shape-drag.ts`. Dropping creates a `canvasNode` with its top-left corner at the cursor, drawn by `components/editor/canvas-node.tsx` as a bordered rectangle. `fitView` now runs only when the canvas opens with nodes, because on an empty canvas it fired on the first drop and moved the node. Build, type check and lint pass. Drag and drop checked in headless Edge with `useLiveblocksFlow` replaced by in-memory state; not tested with Liveblocks or a signed-in session. No connection handles yet.

- `13-node-shape`: `components/editor/node-shape.tsx` draws each shape (CSS for rectangle, pill and circle; stretched SVG for diamond, hexagon and cylinder) with a brighter border when selected, and is used by both the node and the drag preview. `shape-drag-preview.tsx` is a ghost that follows the cursor, sized to the default size times the canvas zoom, with its top-left corner where the node will land. Build and lint pass; checked in headless Edge with real mouse drags on a temporary public page with local state, since removed. Not tested on the real canvas with Liveblocks or a signed-in session, or in Firefox or Safari.

- `14-node-editing`: selected nodes show React Flow's `NodeResizer` handles, with a minimum size of 80 x 48 (`MIN_NODE_SIZE` in `types/canvas.ts`). `components/editor/node-label.tsx` edits the label in a textarea over it (double-click to open, blur or `Escape` to close, `Label` as placeholder). Both go through `onNodesChange`, so `useLiveblocksFlow` needed no changes. Build, type check and lint pass; checked in headless Edge with real mouse input on a temporary public page with local state, since removed. Not tested with Liveblocks, two sessions or a signed-in user, or in Firefox or Safari.

- Label truncation and connect tool (requested in chat, no spec): long labels are clamped to the lines that fit each shape, with the full text in a native tooltip. The toolbar's connect toggle draws arrows between nodes (`components/editor/canvas-edge.tsx`, `lib/edge-geometry.ts`). Build, type check and lint pass; checked in headless Edge with `useLiveblocksFlow` replaced by in-memory state. Not tested with Liveblocks or a signed-in session.

- `15-node-color-toolbar`: `components/editor/node-color-toolbar.tsx` puts a swatch per `NODE_COLORS` pair above each selected node (React Flow's `NodeToolbar`). A swatch sets `data.color` through `updateNodeData`, and the text color follows from the pair. Build and lint pass; checked in headless Edge with real mouse input on a temporary public page with local state, since removed. Not tested with Liveblocks, two sessions or a signed-in user, or in Firefox or Safari.

- `16-edge-behaviour`: nodes have a handle on each side, shown on hover. An edge made on a side handle stays on that side; one made with the connect tool still takes the facing sides. `canvas-edge.tsx` draws right-angle edges, dimmed until hovered or selected, and `edge-label.tsx` edits `data.label` through `updateEdgeData`. New edges are stored with the `canvasEdge` type and arrow. Connecting the same two handles again is ignored, so a label is not overwritten. Type check, lint and build pass; checked in headless Edge with real mouse input, with `useLiveblocksFlow` replaced by in-memory state on a temporary page, since removed. Not tested with Liveblocks, two sessions or a signed-in user, or in Firefox or Safari.

- Fix: double-clicking anywhere on a shape now edits its label, not only the text line in the middle. Checked on all six shapes in headless Edge with in-memory state.

- `17-canvas-ergonomics`: `components/editor/canvas-controls.tsx` is a bottom-left bar, in line with the shape panel, with zoom out, fit view, zoom in, undo and redo. Undo and redo use Liveblocks history, so they cover this user's own changes only. `hooks/useKeyboardShortcuts.ts` handles the zoom and history keys and skips text fields. Fit view does nothing on an empty canvas, where it would otherwise move the first node dropped. The minimap was removed. Type check, lint and build pass; buttons, shortcuts and layout checked in headless Edge with Liveblocks replaced by in-memory state and history. Real Liveblocks history, two sessions, a signed-in user, Firefox and Safari have not been tested.

- `18-starter-template`: three templates in `components/editor/starter-templates.ts` (microservices, CI/CD pipeline, event-driven). The navbar's Templates button opens `starter-templates-modal.tsx`, with an SVG preview per card (`template-preview.tsx`). Importing replaces the canvas in one Liveblocks batch (so one undo restores it) and then fits the view. Type check, lint and build pass; template data checked by script and the previews by headless Edge screenshot. The button, modal and import have not been run in a browser, with or without Liveblocks.

- `19-presence-avatars-cursor`: `components/editor/presence-avatars.tsx` is a group at the top right of the canvas with collaborator avatars (one per user, five then `+N`), a divider and a second Clerk `UserButton`; the navbar is unchanged. `live-cursors.tsx` draws other users' cursors in canvas coordinates. `canvas-flow.tsx` broadcasts the cursor on mouse move and during node drags (React Flow stops `mousemove` then), and clears it on mouse leave. The presence flag `isThinking` is now `thinking`. Build and lint pass. Not checked in a browser, with two sessions or a signed-in user.

- `20-ai-sidebar-shell`: `components/editor/ai-sidebar.tsx` is now the AI Workspace panel, with a header, close button and two tabs. `ai-chat.tsx` (AI Architect) has the empty state, starter chips (they fill the input) and composer; sent messages stay in local state, are lost on reload, and nothing replies. `ai-specs.tsx` (Specs) has a `Generate Spec` button with no behaviour and a static demo card. Type check, lint and build pass; checked in headless Edge on a temporary public page, since removed. Not checked in the real workspace with a signed-in session, with assistant messages, on a narrow screen, or in Firefox or Safari.

- `21-canvas-autosave`: `@vercel/blob` installed. The existing `canvasJsonPath` column holds the blob URL (no migration). `GET`/`PUT /api/projects/[projectId]/canvas` (`app/api/projects/[projectId]/canvas/route.ts`) are open to the owner and collaborators; `PUT` uploads `{ nodes, edges }` as a private blob with a random suffix (the store is private; `GET` reads it with `get()`), stores the URL, then deletes the previous blob. `hooks/use-canvas-autosave.ts` debounces saves by 2s and tracks `saving`/`saved`/`error`; `hooks/use-load-saved-canvas.ts` loads the saved canvas only if the room is empty on open (and re-checks before writing). The navbar has a Save button showing the status and saving at once when clicked, wired through `save-status-context.ts`. Type check, lint and build pass. Not run against the real Blob store, Liveblocks or a signed-in session.

- Fixes after `21` (requested in chat): Delete/Backspace on the canvas wrapper deletes the selection (plus edges attached to deleted nodes) through Liveblocks `onDelete`, and React Flow's `deleteKeyCode` is off. All four side handles are connectable at all times (`nodesConnectable`); only the whole-shape body handle depends on the connect tool, through `ConnectModeContext`. The `fitView` prop is gone; the initial fit runs once in an effect and only if the canvas had nodes on open. `img.clerk.com` is in `images.remotePatterns`. The workspace navbar no longer renders `UserButton` (the presence group has one). Type check, lint and build pass; not tried in a browser.

## In Progress

- None.

## Next Up

- `22-design-agent-api`.

## Open Questions


- `.env.local` now lists `LIVEBLOCKS_SECRET_KEY`, but no request with it has been verified against the hosted service.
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

- Liveblocks uses access tokens (`prepareSession`). Rooms are created private (`defaultAccesses: []`), and each token grants full access to one room only, so removing a collaborator stops new tokens. A token already issued stays valid until it expires. Get the client through `getLiveblocks()`.
- `EditorShell` owns whether the templates modal is open, but `CanvasFlow` renders it, because importing writes to the room. They share `starter-templates-context.ts`, and the navbar button is disabled until the canvas is ready.
- `useLiveblocksFlow` ignores `remove` changes in `onNodesChange` and `onEdgesChange`; delete through `onDelete`.

## Session Notes

- Add context needed to resume work in the next session.
