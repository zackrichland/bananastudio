# Banana Studio

### A fast, reference-aware workspace for high-volume AI image creation

Banana Studio is a premium web workspace for generating creator assets directly with Google's Gemini image models. It replaces fragmented prompting and repeated uploads with a focused production environment built around reusable references, searchable output, and rapid iteration.

The central product idea is **Elements**: named collections of reference images that can be invoked in a prompt with an `@` tag. A creator can define `@Host`, `@Product`, or `@Brand` once, then reuse those visual anchors across generations without rebuilding context every time.

## Why it exists

General-purpose AI interfaces are optimized for isolated chats, not creative production. They add friction when a workflow depends on the same person, product, or visual identity across dozens of assets.

Banana Studio is designed for:

- YouTube thumbnails and creator campaigns
- UGC-style product imagery
- Repeatable brand and character references
- High-volume prompt iteration
- A searchable visual memory of prior work

## Core workflow

```mermaid
flowchart LR
    A[Create reusable Elements] --> B[Write prompt with @ tags]
    B --> C[Resolve reference image sets]
    C --> D[Generate through Gemini API]
    D --> E[Persist image and metadata]
    E --> F[Search, inspect, download, or reuse]
```

## Product capabilities

- Reference-aware prompting with reusable named Elements
- Direct server-side access to Gemini image generation
- Persistent generation history and asset metadata
- Supabase-backed authentication, database, and storage
- Dark, keyboard-friendly production interface
- Prompt controls, generation states, and polished motion
- Responsive gallery for review and reuse
- Architecture for presets, search, and creator-specific workflows

## Technical architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Framework | Next.js 16, React 19, TypeScript | App Router UI and server-side boundaries |
| Design system | Tailwind CSS 4, Radix UI, shadcn patterns | Accessible components and consistent styling |
| Motion | Framer Motion | Generation feedback and interface transitions |
| Backend | Supabase SSR, Postgres, Auth | Sessions and durable application data |
| Media | Supabase Storage | Element references and generated assets |
| Generation | Google Gemini API | Multimodal image creation |

## Data model

The product is organized around three durable concepts:

- **Elements** — named reference collections for a person, product, object, or brand
- **Generations** — prompt, settings, model metadata, output URL, and lifecycle state
- **Assets** — uploaded or generated images stored independently from UI state

That separation allows references to be reused across generations, model providers to evolve, and the gallery to remain queryable as output volume grows.

## Engineering highlights

- **Prompt preprocessing:** `@` references resolve into structured image context before the model request is assembled.
- **Server-side model access:** API calls are kept behind application routes rather than exposed directly from the browser.
- **Durable creative memory:** prompts and outputs become searchable product data, not disposable chat history.
- **Progressive workflow:** the interface starts simple while the underlying schema supports presets, richer search, and multiple model backends.
- **Intentional UX:** the prompt is the center of gravity; the grid becomes the memory of the user's creative output.

## Repository guide

```text
src/app/            Next.js routes, layouts, and server actions
src/components/     Workspace, gallery, dialogs, and shared UI
src/lib/            Supabase, generation, and utility boundaries
supabase/           Database migrations and backend configuration
docs/               Model-provider integration notes
PROJECT_OVERVIEW.md Product decisions and implementation context
```

## Local development

Requirements: Node.js 20+, npm, Supabase, and access to a supported Gemini image model.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The application runs at `http://localhost:3000`. Client-safe Supabase configuration and server-only model credentials are documented in `.env.example`.

## Implementation status

Banana Studio is an active product build with the primary workspace, Elements concept, Supabase foundation, and Gemini integration architecture in place. The next layer is operational depth: richer search, saved presets, usage controls, and production observability.

## What this project demonstrates

- Turning a model API into a repeatable user workflow instead of a thin demo
- Designing a data model around user intent and asset reuse
- Building across frontend, server, storage, authentication, and AI boundaries
- Balancing a strong product point of view with an extensible technical foundation
