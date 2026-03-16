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
