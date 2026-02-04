# Banana Studio - Project Overview

## What Is This?

**Banana Studio** is a premium, dark-themed workspace UI for **Nano Banana Pro** (Google Gemini image generation). It provides direct API access to Gemini's image generation capabilities with a sleek, fast interface optimized for power users.

---

## Why This Exists

Nano Banana Pro (Gemini 3 Pro Image Preview) is one of the most powerful image generation models available, but accessing it through third-party tools like Higgs Field has drawbacks:

- **Cost markup** on API usage
- **Restricted model control** - abstracted away settings
- **UI/UX friction** - interfaces not optimized for high-volume creators

This app solves those problems by providing:

- **Direct API access** to Nano Banana Pro
- **Full control** over the interface and settings
- **Speed-optimized workflow** for YouTube thumbnails, UGC-style images, and creator assets

---

## The Killer Feature: Elements

Inspired by an app called **Crea**, the core differentiator is **Elements**:

- **Reusable, named image buckets** that can be tagged in prompts using `@` symbol
- Allows the model to **consistently recognize a person, brand, or object** without re-uploading images every time
- Example: Create an element `@Zack` with 4 photos, then prompt "A photo of @Zack sitting on a beach" and the model uses those reference images automatically

---

## Design Philosophy

### Core Principles
- The interface should feel **invisible** when creating
- Everything optimized for **speed, reuse, and clarity**
- No clutter. No unnecessary features. No magic the user can't reason about.
- Power comes from structure (Elements, presets, search), not complexity

### Design North Star
- Simple, dark, modern, premium
- Feels closer to **Apple Intelligence / Apple system UI** than a typical "AI tool"
- Ethereal, magical touches during generation - but restrained, tasteful, and fast
- The **prompt box is the center of gravity**
- The **grid is the memory** of your creative output

### Trade-off Rules
- Choose **simplicity** over flexibility
- Choose **clarity** over cleverness
- Choose **speed** over configurability

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 15+** (App Router) | React framework with server components |
| **TypeScript** | Type safety |
| **TailwindCSS** | Styling |
| **shadcn/ui** (Radix) | UI components (dialogs, dropdowns, selects) |
| **Framer Motion** | Animations |
| **Supabase** | Auth, Database, Storage |
| **Gemini API** | Image generation (server-side only) |

---

## API Credentials

### Supabase
- **Project URL**: `https://xhanfixrmtfishxwzrqi.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhoYW5maXhybXRmaXNoeHd6cnFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxMDI4NjAsImV4cCI6MjA4MzY3ODg2MH0.3tOQsA0PXPDngKGeQNQo6P-lwnQg15kvcK-XtGhQDm0`

### Gemini API (Nano Banana Pro)
- **API Key**: `AIzaSyCpIjmTdH5qJELfuBeaRgCQY3lUuPVG0ps`
- **Model**: `gemini-2.0-flash-exp` (can upgrade to `gemini-3-pro-image-preview`)
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`

---

## File Structure

```
banana-studio/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout, dark theme, TooltipProvider
│   │   ├── page.tsx                # Redirects to /workspace or /login
│   │   ├── login/
│   │   │   └── page.tsx            # Magic link authentication
│   │   ├── workspace/
│   │   │   └── page.tsx            # Main workspace (grid + composer)
│   │   ├── auth/
│   │   │   └── callback/route.ts   # OAuth callback handler
│   │   └── api/
│   │       └── generate/
│   │           └── route.ts        # Gemini API integration (POST)
│   │
│   ├── components/
│   │   └── ui/                     # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── popover.tsx
│   │       ├── select.tsx
│   │       └── tooltip.tsx
│   │
│   ├── features/
│   │   ├── workspace/
│   │   │   ├── components/
│   │   │   │   ├── PromptComposer.tsx      # Main input bar with all controls
│   │   │   │   ├── GenerationGrid.tsx      # Responsive grid of generation cards
│   │   │   │   ├── GenerationCard.tsx      # Individual card with hover overlay
│   │   │   │   ├── GenerationModal.tsx     # Detail view modal
│   │   │   │   ├── SearchBar.tsx           # Search input
│   │   │   │   ├── AspectRatioSelect.tsx   # Ratio dropdown
│   │   │   │   ├── PresetSelect.tsx        # Style preset dropdown
│   │   │   │   └── AppleGlowOverlay.tsx    # Generation glow animations
│   │   │   ├── hooks/
│   │   │   │   └── useGenerations.ts       # Fetch/manage generations
│   │   │   └── utils/
│   │   │       ├── presets.ts              # Preset definitions
│   │   │       └── parseElements.ts        # @mention parsing
│   │   │
│   │   └── elements/
│   │       ├── components/
│   │       │   ├── ElementsModal.tsx       # Full-screen elements manager
│   │       │   ├── ElementForm.tsx         # Create element form
│   │       │   └── ElementCard.tsx         # Element display card
│   │       └── hooks/
│   │           └── useElements.ts          # Fetch/manage elements
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser Supabase client
│   │   │   ├── server.ts           # Server Supabase client
│   │   │   └── middleware.ts       # Auth middleware helpers
│   │   └── utils.ts                # cn() class merger
│   │
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces
│   │
│   └── middleware.ts               # Next.js auth middleware
│
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Database schema + RLS policies
│
├── docs/
│   └── NANO_BANANA_PRO_API.md      # Gemini API reference
│
├── public/                         # Static assets
├── .env.local                      # Environment variables (not committed)
├── .env.example                    # Environment template
├── PROJECT_OVERVIEW.md             # This file
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

---

## Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles (auto-created on signup) |
| `element_folders` | Folders for organizing elements |
| `elements` | Named image buckets (e.g., @Zack, @BrandLogo) |
| `element_images` | Images belonging to elements |
| `generations` | Generation records (prompt, settings, status) |
| `generation_images` | Output images from generations |
| `generation_elements` | Join table: which elements were used |

### Row Level Security (RLS)
All tables have RLS enabled. Users can only CRUD their own data.

### Storage Buckets
- `generations` - Output images from Gemini
- `elements` - Reference images for elements

File path convention: `{user_id}/{uuid}.{ext}`

---

## Features

### 1. Workspace Layout
- Full-screen dark background
- "Banana Studio" brand in top-left
- Responsive grid showing generations (newest first)
- Sticky bottom prompt composer bar
- Search bar to filter by prompt text

### 2. Prompt Composer
- Expandable textarea (single line → multi-line)
- **Add images** button (click upload)
- **Paste images** from clipboard (Ctrl+V)
- **Drag & drop** images
- **Aspect ratio** selector (10 ratios: 1:1, 16:9, 9:16, etc.)
- **Preset styles** selector (4 built-in styles)
- **Elements** button to open manager
- **@ autocomplete** for elements
- **Generate** button

### 3. Generation Flow
1. User types prompt, selects settings
2. Clicks Generate
3. **Optimistic UI**: Placeholder card appears immediately with shimmer animation
4. **Apple Intelligence glow**: Rainbow gradient sweeps across screen
5. API processes request (Gemini generates image)
6. Placeholder replaced with final image
7. Generation saved to Supabase

### 4. Generation Cards
- Display generated image
- **Hover overlay**: Prompt snippet, copy button, download button
- **Click**: Opens detail modal with full metadata

### 5. Elements (Core Feature)
- Create named elements (e.g., "Zack", "BrandLogo")
- Upload multiple images per element
- Organize with folders
- Reference in prompts with `@ElementName`
- **Autocomplete** dropdown when typing `@`
- On generate: Images from referenced elements are automatically attached

### 6. Preset Styles
Hidden from user prompt, appended server-side:

| Preset | Label | Description |
|--------|-------|-------------|
| `iphone-ugc` | iPhone UGC Photo (Realistic) | Natural, candid, authentic |
| `youtube-thumbnail` | YouTube Thumbnail (Bold Text) | High contrast, vibrant, clickbait aesthetic |
| `studio-product` | Studio Product Shot | Clean background, perfect lighting |
| `cinematic` | Cinematic | Film still, dramatic lighting, widescreen |

---

## API Integration

### Generate Endpoint (`/api/generate`)

**Request:**
```typescript
{
  prompt: string;
  aspectRatio: "1:1" | "16:9" | "9:16" | ...;
  presetKey: "iphone-ugc" | "youtube-thumbnail" | ... | null;
  elementNames: string[];      // ["Zack", "BrandLogo"]
  referenceImages: {
    base64: string;
    mimeType: string;
  }[];
}
```

**Flow:**
1. Authenticate user via Supabase session
2. Create generation record (status: "generating")
3. Fetch element images from Supabase storage
4. Build final prompt (user prompt + preset style)
5. Call Gemini API with images as `inline_data` parts
6. Save generated image to Supabase storage
7. Update generation record (status: "completed")
8. Return generation with image URL

**Image Limits:**
- Up to 4 images per element (most recent)
- Up to 4 user-uploaded reference images
- Total max: 8 images per request

---

## Animations

### Apple Intelligence Glow
Triggered when generation starts:

1. **Border glow** on prompt composer - Animated rainbow gradient tracing edges
2. **Screen sweep** - Ethereal orbs/ribbons sweep diagonally across viewport

### Card Skeleton
- Shimmer animation on placeholder cards
- "Generating..." pill indicator

---

## Running the Project

### Prerequisites
- Node.js 18+
- Supabase project with storage buckets created
- Database migrations applied

### Setup
```bash
cd banana-studio
npm install
```

### Database Setup
1. Go to Supabase SQL Editor
2. Run contents of `supabase/migrations/001_initial_schema.sql`
3. Create storage buckets: `generations`, `elements`
4. Set bucket policies (see migration file comments)

### Development
```bash
npm run dev
```
Open http://localhost:3000

### Production Build
```bash
npm run build
npm start
```

---

## Key Files to Modify

| File | When to modify |
|------|----------------|
| `src/features/workspace/utils/presets.ts` | Add/change style presets |
| `src/app/api/generate/route.ts` | Modify Gemini API call, change model |
| `src/features/workspace/components/PromptComposer.tsx` | Add composer features |
| `src/features/elements/components/ElementsModal.tsx` | Modify elements UI |
| `src/app/globals.css` | Adjust theme colors, animations |
| `supabase/migrations/` | Database schema changes |

---

## Future Improvements (Not Implemented)

- Image history/favorites
- Batch generation
- Prompt templates
- Export/import elements
- Team workspaces
- Usage analytics
- Model selection (switch between Gemini models)

---

## Notes

- API key is **never exposed client-side** - all Gemini calls go through `/api/generate`
- Authentication uses Supabase magic link (email)
- All user data is isolated via Row Level Security
- Generated images include Google's **SynthID watermark** (built into Gemini)
