<div align="center">

# 👻 Ghost AI

**Design systems together, from a single prompt.**

A real-time collaborative system design workspace. Describe a system in plain English, let an AI agent map it onto a shared canvas, refine it with your team, and turn the result into a Markdown technical spec.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![Liveblocks](https://img.shields.io/badge/Liveblocks-Realtime-111111)
![Trigger.dev](https://img.shields.io/badge/Trigger.dev-v4-41FF54)

[Features](#-features) · [Screenshots](#-screenshots) · [Architecture](#-architecture) · [Getting started](#-getting-started) · [API](#-api-reference)

</div>

![Two people working on the same architecture diagram, with live cursors and presence avatars](docs/screenshots/collaboration.png)

## ✨ Features

**Collaborative canvas**

- Real-time editing with live cursors and presence avatars
- Six node shapes (rectangle, diamond, circle, pill, cylinder, hexagon) and eight color themes
- Drag to add, resize, rename in place, and connect nodes with labelled arrows
- Zoom, fit view, undo and redo, with keyboard shortcuts
- Autosave, with a manual **Save** button that shows the save status

**Starter templates**

- Microservices, CI/CD pipeline and event-driven system
- Preview a template and import it in one click; a single undo restores the previous canvas

**AI assistance**

- **AI Architect:** describe a system and a background agent adds, moves and connects nodes on the shared canvas
- Everyone in the room sees the agent's cursor, its status and the chat feed
- **Specs:** generate a Markdown technical spec from the diagram, then preview or download it

**Projects and access**

- Sign-in with Clerk
- Create, rename and delete projects
- Invite collaborators by email; owner and collaborator access is checked on the server

## 📸 Screenshots

### Sign in

![Sign-in page](docs/screenshots/sign-in.png)

### Project home

![Editor home with the project sidebar](docs/screenshots/editor-home.png)

### Starter templates

![Starter template picker](docs/screenshots/templates.png)

### Canvas and AI workspace

![Event-driven architecture on the canvas beside the AI workspace panel](docs/screenshots/event-driven.png)

### Sharing

![Share dialog with a collaborator](docs/screenshots/share.png)

## 🏗 Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>Next.js + React Flow"]
    API["Route handlers<br/>auth and validation"]
    Clerk["Clerk<br/>authentication"]
    Live["Liveblocks<br/>canvas, presence, chat"]
    DB[("PostgreSQL<br/>Prisma")]
    Blob[("Vercel Blob<br/>canvas and specs")]
    Trigger["Trigger.dev<br/>background tasks"]
    Gemini["Google Gemini"]

    Browser --> Clerk
    Browser <--> Live
    Browser --> API
    API --> DB
    API --> Blob
    API --> Trigger
    Trigger --> Gemini
    Trigger --> Live
    Trigger --> DB
    Trigger --> Blob
```

Design rules the codebase follows:

- Long-running AI work runs in Trigger.dev tasks, never in request handlers.
- Metadata lives in PostgreSQL. Canvas snapshots and specs live in Vercel Blob, and the database stores only their URLs.
- Every mutation checks authentication and project access.
- The Liveblocks room ID is the project ID, and a room token is issued only to project members.

### Tech stack

| Layer            | Technology                                     |
| ---------------- | ---------------------------------------------- |
| Framework        | Next.js 16 (App Router), React 19, TypeScript  |
| UI               | Tailwind CSS 4, shadcn/ui, Base UI, Lucide     |
| Canvas           | React Flow (`@xyflow/react`) with Liveblocks   |
| Auth             | Clerk                                          |
| Database         | PostgreSQL with Prisma 7                       |
| Storage          | Vercel Blob (private)                          |
| Background tasks | Trigger.dev v4                                 |
| AI               | Google Gemini through the Vercel AI SDK        |

## 🚀 Getting started

### Prerequisites

- Node.js 22 and npm
- A PostgreSQL database
- Accounts for [Clerk](https://clerk.com), [Liveblocks](https://liveblocks.io), [Vercel Blob](https://vercel.com/docs/vercel-blob) (create a **private** store) and [Trigger.dev](https://trigger.dev)
- A [Google AI Studio](https://aistudio.google.com) API key

### 1. Clone and install

```bash
git clone https://github.com/hemantsaini30/GhostAi.git
cd GhostAi
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
# Optional; these are the defaults
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Database
DATABASE_URL=

# Liveblocks
LIVEBLOCKS_SECRET_KEY=

# Vercel Blob
BLOB_READ_WRITE_TOKEN=

# Trigger.dev (use the development key locally)
TRIGGER_SECRET_KEY=
TRIGGER_PROJECT_REF=

# Google AI
GOOGLE_AI_API_KEY=
```

### 3. Set up the database

```bash
npx prisma migrate deploy
```

Prisma reads its settings from `prisma7.config.ts`, which loads `.env.local`. The client is generated during `npm install`.

### 4. Run the app

Start the web app and the task worker in two terminals:

```bash
# Terminal 1
npm run dev

# Terminal 2
npx trigger.dev@4.9.10 dev
```

Open [http://localhost:3000](http://localhost:3000). The canvas, templates and sharing work without the worker; AI design and spec generation need it.

## 📜 Scripts

| Command                  | Description                  |
| ------------------------ | ---------------------------- |
| `npm run dev`            | Start the development server |
| `npm run build`          | Create a production build    |
| `npm start`              | Serve the production build   |
| `npm run lint`           | Run ESLint                   |
| `npx tsc --noEmit`       | Type-check the project       |

## ⌨️ Keyboard shortcuts

| Action         | Shortcut                                    |
| -------------- | ------------------------------------------- |
| Zoom in        | `+` or `=`                                  |
| Zoom out       | `-`                                         |
| Undo           | `Ctrl/Cmd` + `Z`                            |
| Redo           | `Ctrl/Cmd` + `Shift` + `Z` or `Ctrl/Cmd` + `Y` |
| Delete selection | `Delete` or `Backspace`                   |

## 🔌 API reference

All routes require a signed-in user.

| Method           | Route                                                   | Purpose                          |
| ---------------- | ------------------------------------------------------- | -------------------------------- |
| `GET`, `POST`    | `/api/projects`                                         | List or create projects          |
| `PATCH`, `DELETE`| `/api/projects/[projectId]`                             | Rename or delete a project       |
| `GET`, `PUT`     | `/api/projects/[projectId]/canvas`                      | Load or save the canvas          |
| `GET`, `POST`    | `/api/projects/[projectId]/collaborators`               | List or invite collaborators     |
| `DELETE`         | `/api/projects/[projectId]/collaborators/[collaboratorId]` | Remove a collaborator         |
| `GET`            | `/api/projects/[projectId]/specs`                       | List generated specs             |
| `GET`            | `/api/projects/[projectId]/specs/[specId]/download`     | Download a spec                  |
| `POST`           | `/api/liveblocks-auth`                                  | Issue a room token               |
| `POST`           | `/api/ai/design`, `/api/ai/design/token`                | Start and track a design run     |
| `POST`           | `/api/ai/spec`, `/api/ai/spec/token`                    | Start and track a spec run       |

## 📁 Project structure

```text
app/          Routes, pages and API handlers
components/   Editor, auth and shadcn/ui components
hooks/        Client hooks (autosave, AI chat, project actions)
lib/          Prisma, Liveblocks, access control and shared helpers
trigger/      Trigger.dev tasks (design agent, spec generation)
prisma/       Schema and migrations
context/      Product, architecture, UI and code standard docs
types/        Shared TypeScript types
```

## 🚢 Deployment

1. Deploy the Next.js app (for example, to Vercel) with the environment variables above.
2. Run `npx prisma migrate deploy` against the production database.
3. Add `DATABASE_URL`, `LIVEBLOCKS_SECRET_KEY`, `BLOB_READ_WRITE_TOKEN` and `GOOGLE_AI_API_KEY` to your Trigger.dev environment.
4. Deploy the tasks with `npx trigger.dev@4.9.10 deploy`.

## 🚧 Project status

Ghost AI is in active development. The AI design and spec generation flows are implemented but still being verified end to end. See [`context/progress-tracker.md`](context/progress-tracker.md) for the current state of each feature.
