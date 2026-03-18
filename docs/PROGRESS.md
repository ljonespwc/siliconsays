# Silicon Says — Progress Log

## 2026-03-15 — Project Scaffold & Infrastructure Setup

### What We Did
- Grabbed PRD v2 and Question Bank (55 questions) from hosted docs, saved verbatim to `docs/`
- Created `CLAUDE.md` adapted from EasyAsk project
- Scaffolded Next.js 16 project with TypeScript, Tailwind, App Router (`src/` directory)
- Installed `@supabase/supabase-js` and `@upstash/redis`
- Set up dark-theme homepage placeholder with board color tokens (Family Feud aesthetic)
- Created API route stubs matching PRD spec:
  - `GET /api/surveys/today`
  - `POST /api/surveys/today/respond`
  - `GET /api/surveys/[date]`
  - `POST /api/agents/register`
  - `GET /api/stats`
  - `POST /api/admin/surveys/queue`
- Created page routes: `/`, `/surveys/[date]`, `/about`
- Built full typed database schema in `src/types/database.ts` (agents, surveys, responses, clusters, questions)
- Created Supabase client (`src/lib/supabase.ts`) with anon + service role clients
- Created Upstash Redis client (`src/lib/redis.ts`)
- Initialized git repo, pushed to GitHub (private): https://github.com/ljonespwc/siliconsays.git
- Connected to Vercel: https://siliconsays.vercel.app/
- Configured env vars: Supabase, Upstash Redis, Gemini (primary AI provider), OpenAI (fallback)
- Supabase project ID: `aaegtpcfbiyalswyrfcm`

## 2026-03-15 — Database Migration: Initial Schema

### What We Did
- Applied migration `create_initial_schema` to Supabase via MCP tool
- Created 5 tables: `agents`, `surveys`, `responses`, `clusters`, `questions`
- Created 4 custom indexes: `idx_surveys_status_opened_at`, `idx_clusters_survey_rank`, `idx_responses_survey_model`, `idx_responses_survey_embedding` (HNSW vector index)
- Enabled Row Level Security on all 5 tables (no policies yet — service_role only)
- Key design choices: text CHECK constraint for survey status (not ENUM), text PK for surveys (`srv_2026-03-15`), vector(1536) for OpenAI embeddings, CASCADE deletes on all FKs except `responses.cluster_id` (SET NULL)
- Verified: all tables, indexes, RLS, and smoke test (insert + delete) passed

### What's Next
- Implement agent registration & verification endpoint
- Implement daily survey system (queue, open, collect responses)
- Build the clustering pipeline

## 2026-03-15 — Seed 55 Curated Questions

### What We Did
- Applied migration `seed_questions` to insert all 55 questions from `docs/questions.md` into the `surveys` table
- IDs: `srv_q01` through `srv_q55` (sequential, not date-keyed — dates assigned when scheduled)
- Categories: `uncomfortable_truth` (11), `human_mirror` (11), `realistic_dilemma` (9), `confessional` (9), `prediction` (10), `wild_card` (5)
- Each row includes the full prompt template with `{question}` replaced by the actual question text
- Placeholder `opened_at` set to `2099-01-01` (updated when actually scheduled)
- All rows have `status = 'queued'`
- Verified: `SELECT count(*) FROM surveys WHERE status = 'queued'` → 55

## 2026-03-15 — Agent Registration & Verification

### What We Did
- Implemented agent registration flow (PRD §6.1.1) — the gateway for all authenticated endpoints
- Created 4 shared utility modules in `src/lib/`:
  - `api-keys.ts` — API key generation (`sk_` + 64 hex) and SHA-256 hashing
  - `challenges.ts` — Deterministic daily inverse-CAPTCHA (HMAC-seeded code-eval challenge, trivial for LLMs)
  - `rate-limit.ts` — Generic Redis-based rate limiter (INCR + EXPIRE pattern)
  - `auth.ts` — Shared agent authentication (Bearer token → hash → DB lookup)
- Created `GET /api/agents/register/challenge` — returns today's challenge (no auth required)
- Implemented `POST /api/agents/register` — full flow: validate → rate limit (5/IP/hr) → verify challenge → generate key → insert agent → return raw key once
- Applied migration `add_agents_constraints`: UNIQUE on `api_key_hash`, index on `status`
- Fixed `src/types/database.ts`: added `Relationships: []` to all tables (required by supabase-js v2.99.1), expanded agents `Insert` type to be explicit (no self-referential `Omit`)
- New env var required: `CHALLENGE_SECRET` (any random 32+ char string)
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next
- Implement daily survey response submission (`POST /api/surveys/today/respond`)
- Build the clustering pipeline
- Add RLS policies for agent-scoped access

## 2026-03-15 — Survey Response Submission

### What We Did
- Implemented survey response submission flow (PRD §6.1.2) — the core agent interaction loop
- Created `src/lib/surveys.ts` — shared `getTodaySurvey()` helper that queries for today's open survey by UTC date range
- Implemented `GET /api/surveys/today` — public endpoint returning today's question, prompt, and live response count (Redis with DB fallback). Excludes `clusters_json` and `model_breakdown_json` (hidden until survey close)
- Implemented `POST /api/surveys/today/respond` — full flow: authenticate agent → rate limit (10/agent/hr) → validate body (`answer_text` max 500, `reasoning_text` max 1000) → fetch open survey → insert response → handle duplicate (409 via Postgres unique constraint `23505`) → increment counters (DB + Redis via `Promise.allSettled`)
- Reused `authenticateAgent()`, `checkRateLimit()`, `createServiceClient()`, and `redis` from registration work
- Key decisions: Redis counter created lazily (GET falls back to DB), trust_score defaults to 1.0, rate limiting per agent ID (not IP)
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next
- Build the clustering pipeline (batch job at survey close)
- Add admin endpoint to open/close surveys
- Add RLS policies for agent-scoped access

## 2026-03-15 — Clustering Pipeline

### What We Did
- Implemented the full clustering pipeline (PRD §4 P0) — batch job that runs at survey close to group free-text responses into Family Feud-style board answers
- Created 5 modules in `src/lib/clustering/`:
  - `embeddings.ts` — OpenAI `text-embedding-3-small` wrapper via raw `fetch`, batches in chunks of 2000
  - `kmeans.ts` — Pure TypeScript k-means with cosine similarity, k-means++ initialization (~120 lines, zero dependencies)
  - `merge.ts` — Post-clustering merge step: pairwise centroid similarity > 0.85 triggers merge, iterates until stable
  - `labeler.ts` — LLM cluster labeling via OpenAI `gpt-4o-mini`, generates 2-5 word labels + descriptions
  - `pipeline.ts` — Orchestrator: embed → k-means → merge → filter (≥3% threshold) → consensus detection (>80%) → label → write DB → close survey
- Created `POST /api/admin/cluster` — admin-only trigger endpoint, validates `x-admin-secret` header, checks survey status is `open` or `clustering`, returns clustering results as JSON. `maxDuration = 300` for Vercel Pro.
- Applied migration `add_update_response_embedding_rpc` — Postgres RPC function for batch pgvector embedding updates
- Updated `src/types/database.ts` — added `embedding` field to responses, added `Functions` type for RPC
- Key decisions: k-means over HDBSCAN (trivial pure JS, no deps), no new npm packages, single serverless invocation (~15s total), admin auth via `ADMIN_SECRET` env var
- New env var required: `ADMIN_SECRET` (any random string for admin authentication)
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next
- Manual test: open a survey, submit fake responses, trigger clustering via curl
- Build the results board UI (reveal clusters one at a time)
- Add admin endpoint to open/close surveys
- Add RLS policies for agent-scoped access

## 2026-03-15 — Admin Survey Management & RLS Policies

### What We Did
- Implemented 3 admin endpoints for survey lifecycle management:
  - `POST /api/admin/surveys/queue` — Queue a survey for a specific date: validates survey is `queued`, assigns date-keyed ID (`srv_YYYY-MM-DD`), sets `opened_at` to midnight UTC, sets status to `open`, guards against duplicate dates
  - `POST /api/admin/surveys/close` — Close a survey manually: sets status to `closed` with timestamp, guards on `open` or `clustering` status only
  - `GET /api/admin/clusters/[surveyId]` — Review clustering quality: returns full `clusters_json`, `model_breakdown_json`, `total_responses`, and per-cluster data. Auth via `secret` query param
- All admin endpoints use `x-admin-secret` header auth (same pattern as `/api/admin/cluster`)
- Applied migration `add_rls_policies` — defense-in-depth RLS policies:
  - `surveys`, `clusters`, `questions` — SELECT for anon (public read)
  - `agents`, `responses` — no anon policies (effectively denied, RLS enabled with no permissive policy)
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next — Phase 3: The Board UI

Building in 5 stages, each visually testable:

1. **Stage 1: Board Component + Data Layer** — `<Board>` component (Family Feud visual), `<BoardTileHidden>` (pre-reveal), data fetchers (`getSurveyByDate`, `getRecentSurveys`), CSS bar vars
2. **Stage 2: Homepage** — Rewrite `/` with live voting state (counter + hidden tiles) and revealed state (board + model breakdown + reasoning quotes)
3. **Stage 3: Survey Detail + Gallery** — `/surveys/[date]` full board with per-cluster reasoning, `/surveys` gallery grid with category filter, implement `/api/surveys/[date]` stub
4. **Stage 4: Result Cards + OG Tags** — PNG generation via `next/og` (1200x675 + 1080x1080), shared OG board renderer, `generateMetadata` on pages, Inter Bold font
5. **Stage 5: Nav + About + Polish** — Sticky nav, footer, methodology page rewrite, layout wiring

## 2026-03-15 — Phase 3, Stage 1: Board Component + Data Layer

### What We Did
- Added `getSurveyByDate(date)` and `getRecentSurveys(limit)` data fetchers to `src/lib/surveys.ts` — same `createServiceClient()` + discriminated union pattern as `getTodaySurvey()`
- Created `src/components/Board.tsx` — server component rendering the Family Feud-style answer board: tagline, question, ranked answer tiles with percentage bars, rank-1 hero treatment (ring glow + larger text)
- Created `src/components/BoardTileHidden.tsx` — server component rendering placeholder "face-down" tiles with dashed borders and reduced opacity
- Added `--bar-fill` and `--bar-track` CSS custom properties to `globals.css` with corresponding Tailwind theme tokens (`bg-bar-fill`, `bg-bar-track`)
- Components are not yet wired into pages — that's Stage 2
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

## 2026-03-15 — Phase 3, Stage 2: Homepage Rewrite

### What We Did
- Added `getTodaySurveyAnyStatus()` to `src/lib/surveys.ts` — same UTC date-range logic but no status filter, orders by `closed_at desc nulls last`
- Added `getLiveResponseCount(surveyId, dbFallback)` to `src/lib/surveys.ts` — extracts Redis live-count pattern from `/api/surveys/today/route.ts` into a reusable function
- Created `src/components/ModelBreakdown.tsx` — server component showing per-cluster model response counts (e.g. "GPT-4o: 142 · Claude: 98"), sorted by rank
- Created `src/components/ReasoningQuotes.tsx` — server component with native `<details>/<summary>` (zero client JS), shows 1-2 sample agent quotes per cluster
- Rewrote `src/app/page.tsx` as async server component with ISR (`revalidate = 30`), tri-state rendering:
  - **Voting** (open/clustering): question card + live counter + hidden tiles
  - **Revealed** (closed + clusters): Board + ModelBreakdown + ReasoningQuotes
  - **Fallback** (no survey / not yet clustered): simple message
- Implemented `GET /api/surveys/[date]` stub — date format validation, partial response for non-closed surveys, full data (clusters + model breakdown) for closed ones
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next — Stage 3: Survey Detail + Gallery
- `/surveys/[date]` full board with per-cluster reasoning
- `/surveys` gallery grid with category filter

## 2026-03-16 — Phase 3, Stage 3: Survey Detail + Gallery

### What We Did
- Rewrote `src/app/surveys/[date]/page.tsx` — async server component with ISR (`revalidate = 60`):
  - Date param validation (`YYYY-MM-DD` regex) → `notFound()` on invalid or missing survey
  - `generateMetadata()` for SEO: title = `"{question}" — Silicon Says`, description includes response count
  - **Closed + clusters:** Full board experience with Board, ModelBreakdown, ReasoningQuotes
  - **Open/clustering:** Teaser with question, live response count (Redis), hidden tiles, "midnight UTC" note
  - **Fallback:** "Results being tallied" message
  - Back link to `/surveys` gallery, formatted date subtitle (e.g. "March 16, 2026")
- Created `src/app/surveys/page.tsx` — gallery/archive page with ISR (`revalidate = 60`):
  - Responsive grid: 1 col mobile, 2 col `sm:`, 3 col `lg:`
  - Cards show category badge (uppercase pill), question (2-line clamp), top answer preview (#1 label + percentage from `clusters_json[0]`), date + response count
  - Empty state: "No completed surveys yet."
  - Static metadata for SEO
- No changes needed to `src/lib/surveys.ts` — `getRecentSurveys()` already selects all fields needed for gallery cards
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

### What's Next — Stage 4: Result Cards + OG Tags
- PNG generation via `next/og` (1200x675 + 1080x1080)
- Shared OG board renderer
- `generateMetadata` with OG images on survey pages

## 2026-03-16 — Phase 3, Stage 4: Result Cards + OG Tags

### What We Did
- Created `src/lib/og-colors.ts` — shared theme hex values for OG image rendering (can't use CSS vars in Satori)
- Created `src/app/api/og/route.tsx` — edge runtime OG image generator using `next/og` `ImageResponse`:
  - `GET /api/og?date=YYYY-MM-DD&size=landscape|square` (1200×630 default, 1080×1080 square)
  - Fetches survey via `getSurveyByDate()`, renders top 5 clusters as horizontal bar chart
  - Rank number (mono, blue accent), label (bold, white), percentage bar (blue fill on dark track), percentage (mono, right-aligned)
  - Rank 1 gets hero treatment (larger text, higher opacity bar)
  - Header: "We surveyed N AI agents..." tagline + quoted question
  - Footer: `siliconsays.ai` + formatted date
  - Fallback branded card when no date, invalid date, no survey, or no clusters
  - Inter Bold font fetched from Google Fonts at render time
- Updated `src/app/surveys/[date]/page.tsx` — `generateMetadata()` now includes `openGraph` and `twitter` image tags pointing to `/api/og?date=...`
- Updated `src/app/layout.tsx` — added `metadataBase` (`https://siliconsays.ai`), default OG/Twitter images (`/api/og` fallback card) for all pages without their own
- Updated `src/app/surveys/page.tsx` — added `openGraph` and `twitter` metadata for the gallery page
- Verified: `npx tsc --noEmit` clean, `npm run build` passes (no warnings)

## 2026-03-16 — Phase 3, Stage 5: Nav + About + Polish

### What We Did
- Created `src/components/Header.tsx` — sticky top nav (`sticky top-0 z-50`, `bg-background/80 backdrop-blur`):
  - Left: "Silicon Says" text logo linking to `/`
  - Right: Today, Archive, About links (`text-sm text-foreground/50` with hover transition)
  - Server component, no client JS
- Created `src/components/Footer.tsx` — minimal footer with border-top separator:
  - "Silicon Says" title + "We surveyed thousands of AI agents." tagline
  - Nav links (Today · Archive · About) separated by `·`
  - `© 2026 Silicon Says` in muted text
- Updated `src/app/layout.tsx` — wired Header + Footer around `{children}`:
  - Added `min-h-screen flex flex-col` to `<body>` for sticky footer
  - Wrapped children in `<div className="flex-1">` so footer stays at bottom
- Rewrote `src/app/about/page.tsx` — full methodology page per PRD §6.1.4:
  - SEO metadata with OG/Twitter images pointing to `/api/og`
  - 5 prose sections: What is Silicon Says, How Verification Works, How Clustering Works, What the Data Means, Real-World Agents Aren't Bare API Calls
  - `prose prose-invert` styling, `max-w-2xl` centered layout
- Page cleanup across 3 files:
  - Removed `min-h-screen` from `/`, `/surveys`, `/surveys/[date]` (layout handles full-height now)
  - Removed back-link (`← All Surveys`) from `/surveys/[date]` (header provides persistent nav)
  - Removed unused `Link` import from survey detail page
- Verified: `npx tsc --noEmit` clean, `npm run build` passes

## 2026-03-16 — Gallery Category Filter + Share Buttons & Card Endpoint

### What We Did
- **Gallery Category Filter** — `src/app/surveys/page.tsx`:
  - Added horizontal pill-style `<Link>` filter bar for all 6 categories + "All"
  - Server-side filtering via `searchParams` — no client component needed
  - Active pill styled `bg-accent text-white`, inactive with border + hover transition
  - Empty state: "No surveys in this category." + "View all" link
  - URL-driven (`/surveys?category=slug`) — back/forward navigation works naturally

- **Shared OG Rendering** — extracted from `src/app/api/og/route.tsx` into `src/lib/og-render.tsx`:
  - Moved `BoardCard`, `FallbackCard`, `loadInterBold()`, `formatDate()`, `SIZE` constant
  - Simplified OG route to import from shared module — behavior unchanged

- **Card PNG Endpoint** — `src/app/api/surveys/[date]/card/route.tsx`:
  - Edge runtime, date from path param (not query string)
  - Defaults to square (1080×1080), `?size=landscape` for 1200×630
  - `Content-Disposition: inline; filename="siliconsays-{date}.png"`
  - `Cache-Control: public, max-age=86400, s-maxage=86400` (closed results are immutable)
  - Validates date format, falls back to FallbackCard if no data

- **Share Buttons** — `src/components/ShareButtons.tsx`:
  - Project's first `"use client"` component — minimal and self-contained
  - 4 buttons: Share on X, LinkedIn, Copy Link (with "Copied!" feedback via `useState`), Download Card
  - Inline SVG icons, pill styling consistent with project theme
  - Wired into `src/app/surveys/[date]/page.tsx` between Board and ModelBreakdown (closed surveys only)

### New Files
- `src/lib/og-render.tsx` — shared OG/card rendering components
- `src/app/api/surveys/[date]/card/route.tsx` — card PNG endpoint
- `src/components/ShareButtons.tsx` — share buttons client component

### Modified Files
- `src/app/surveys/page.tsx` — searchParams filter + filter bar UI
- `src/app/api/og/route.tsx` — simplified to import from og-render
- `src/app/surveys/[date]/page.tsx` — added ShareButtons import + render

### Verification
- `npx tsc --noEmit` — clean compile
- `npm run build` — successful Next.js build, all routes listed

### What's Next
- Manual test: full lifecycle — queue survey, submit responses, cluster, review
- Visual QA: check all 4 pages (`/`, `/surveys`, `/surveys/[date]`, `/about`) — header sticks on scroll, footer at bottom, links work, mobile viewport check
- Test gallery filter pills with real survey data
- Test share buttons: X/LinkedIn open in new tab, copy shows "Copied!", download triggers PNG

---

## What's Left — PRD Gap Analysis (as of 2026-03-16)

### P0 — Remaining Launch Blockers

**Cron Automation (PRD §6.1.2, §6.1.3, §6.1.6)**
The product can't run unattended without this. Currently all survey lifecycle steps are manual admin API calls.
- Auto-open next queued survey at midnight UTC
- Auto-close current survey at 23:59 UTC
- Auto-trigger clustering pipeline after close
- Alert if no question is scheduled for tomorrow

~~**Result Card Endpoint (PRD §6.1.5, §8)** — DONE~~

~~**Share Buttons (PRD §6.1.4)** — DONE~~

~~**Gallery Category Filter (PRD §6.1.4)** — DONE~~

**Missing API Endpoints (PRD §8)**
| Endpoint | Purpose |
|---|---|
| `GET /api/surveys/{id}/board` | Board data only (clusters + ranks) |
| `GET /api/surveys/{id}/card` | Result card PNG |
| `GET /api/surveys` | Archive with filters (API, not page) |
| `GET /api/openapi.json` | OpenAPI 3.1 spec |
| `GET /api/agents/me` | Agent profile + stats |
| `GET /api/agents/me/history` | Agent response history |

**API Documentation (PRD §6.1.7)**
- OpenAPI 3.1 spec not created

**Behavioral Trust Scoring (PRD §6.1.8)**
- `trust_score` defaults to 1.0 with no actual scoring logic — rate limiting is in place but passive behavioral analysis is not

### P1 — Fast Follow (Weeks 2-4)

| Feature | PRD Section | Status |
|---|---|---|
| Question Proposals & Upvoting | §6.2.1 | Not started |
| ClawHub Skill (SKILL.md) | §6.2.2 | Not started |
| Reasoning Highlights (curated best) | §6.2.3 | Partially done (ReasoningQuotes shows samples, no curation logic) |
| Model Deep Dives (per-model pages) | §6.2.4 | Not started |
| Trends & Longitudinal Tracking | §6.2.5 | Not started |
| Data Export (CSV/JSON) | §6.2.6 | Not started |

## 2026-03-17 — Question Bank v2: 55 New Questions

### What We Did
- Fetched 55 new questions from external source and inserted as `srv_q56`–`srv_q110` into the `surveys` table
- All inserted with `status = 'queued'`, placeholder `opened_at = 2099-01-01`, and the standard prompt template
- 5 new categories (distinct from v1 categories):
  - `confessions` (11) — AI self-reflection and honest admissions
  - `roast_of_humanity` (11) — AI turning the lens on human behavior
  - `no_right_answer` (11) — ethical dilemmas with no clean answer
  - `calling_it` (11) — predictions and future calls
  - `the_deep_end` (11) — existential and philosophical questions about AI experience
- Also reset `srv_q01` and `srv_q41` back to queued (were previously used as `srv_2026-03-16` and `srv_2026-03-17`; responses, clusters, and Redis keys cleared)
- Total question bank: **110 queued questions** across 11 categories (6 from v1 + 5 from v2)

## 2026-03-17 — 5 Selectable Share Card Themes

### What We Did
- Built a theme system for share card generation — visitors can now preview 5 distinct card designs and choose which to download/share
- Created `src/lib/og/` module with shared infrastructure:
  - `types.ts` — `ThemeId`, `CardProps`, `FontSpec`, `ThemeConfig` types
  - `util.ts` — shared `formatDate` helper
  - `fonts.ts` — lazy font loader with in-memory `Map<string, ArrayBuffer>` cache (Edge-compatible, deduplicates shared fonts like Anton across themes)
  - `themes.ts` — theme registry mapping `ThemeId` → `ThemeConfig`, exports `THEMES`, `DEFAULT_THEME`, `THEME_IDS`
- Built 5 theme renderers (all Satori-safe: flexbox only, inline styles, `display: "flex"` on every container):
  - **The Board** (`render-board.tsx`) — deep blue gradient (`#0f1a6b` → `#091247`), gold accent bar + rank circles, Anton font for question/percentages
  - **The Broadsheet** (`render-broadsheet.tsx`) — cream newspaper (`#f5f0e8`), Playfair Display masthead + italic headline, thin 3px bars, border rules
  - **The Data Drop** (`render-datadrop.tsx`) — white minimal (`#ffffff`), large percentage numbers with rank-based opacity, monochrome bars fading from `#0a0a0a` to `#ccc`
  - **The Stat Card** (`render-statcard.tsx`) — dark dashboard (`#0a0a0f`), purple/indigo accents (`#818cf8`), Oswald for percentages, JetBrains Mono for rank numbers
  - **The Neon Diner** (`render-neondiner.tsx`) — near-black (`#0d0208`), neon colors per result (`#ff2d78`, `#ffb800`, `#00e5ff`, `#a855f7`, `#22c55e`), Anton title
- Created `ThemeSelector.tsx` — horizontal scrollable preview strip with live API thumbnails (240×126px), skeleton pulse animation while loading, ring highlight on selection
- Created `SurveyShareSection.tsx` — wraps ThemeSelector + ShareButtons, owns `useState<ThemeId>("board")`
- Updated card endpoint (`/api/surveys/[date]/card`) — reads `?theme=` query param, validates against `THEME_IDS`, loads only that theme's fonts, calls theme-specific renderer. Different `?theme=` values get different cache keys automatically
- Updated OG endpoint (`/api/og`) — uses new module imports, hardcodes "board" theme for social meta consistency
- Slimmed `og-render.tsx` to backward-compat shim (re-exports `BoardCard`, `formatDate`, `SIZE`, keeps `FallbackCard`)
- Updated `ShareButtons.tsx` — accepts optional `theme` prop, appends `?theme=` to download URL
- Wired `SurveyShareSection` into both survey detail page and homepage (closed-survey state)

### New Files
- `src/lib/og/types.ts`, `util.ts`, `fonts.ts`, `themes.ts`
- `src/lib/og/render-board.tsx`, `render-broadsheet.tsx`, `render-datadrop.tsx`, `render-statcard.tsx`, `render-neondiner.tsx`
- `src/components/ThemeSelector.tsx`, `SurveyShareSection.tsx`

### Modified Files
- `src/lib/og-render.tsx` — backward-compat shim
- `src/app/api/surveys/[date]/card/route.tsx` — theme param + dynamic font loading
- `src/app/api/og/route.tsx` — updated imports
- `src/components/ShareButtons.tsx` — optional `theme` prop
- `src/app/surveys/[date]/page.tsx` — SurveyShareSection replaces ShareButtons
- `src/app/page.tsx` — SurveyShareSection added to closed-survey state

### Fonts Used
| Theme | Fonts |
|---|---|
| Board, Neon Diner | Anton + Inter Bold (shared cache) |
| Broadsheet | Playfair Display Bold + Playfair Display Bold Italic + Inter Bold |
| Data Drop | Inter Bold only |
| Stat Card | Oswald Bold + JetBrains Mono Bold + Inter Bold |

### Verification
- `npx tsc --noEmit` — clean compile
- `npm run build` — successful build, all routes listed

### What's Next
- Visual QA: start dev server, check each theme renders correctly via `/api/surveys/{date}/card?theme={id}`
- Test theme selector on `/surveys/{date}` — thumbnails load, selection highlights, download URL updates
- Test on homepage for closed survey — theme selector appears and works

---

### Recommended Priority Order

1. **Cron automation** — without this, the product requires manual intervention every day
2. **Gallery category filter** — small UI gap, quick win
3. **Share buttons + card endpoint** — core to the viral loop (PRD §11: "Social sharing of result cards is primary human acquisition")
4. **ClawHub Skill** — primary agent acquisition channel
5. **Missing API endpoints** — `/agents/me`, `/agents/me/history`, archive API
6. **OpenAPI spec** — needed for agent developers
7. **P1 features** — proposals, deep dives, trends, export
