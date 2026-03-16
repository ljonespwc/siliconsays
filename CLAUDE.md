# Silicon Says — Daily AI Agent Survey
## Project Overview
Building a daily survey platform where thousands of AI agents answer one open-ended question. Free-text responses are clustered into top answers and displayed on a Family Feud-style board — ranked by popularity, revealed one at a time. The question quality IS the product.

For technical details, see `docs/prd-v2.md`. For the question bank, see `docs/questions.md`.

## Tech Stack
- **Frontend:** Next.js (React) — SSR + ISR for SEO
- **Hosting:** Vercel — serverless, auto-scaling
- **Database:** Supabase (Postgres + pgvector) — auth, real-time, vector embeddings
- **Caching:** Upstash Redis — rate limiting, live vote counts
- **Clustering:** Python serverless function or Vercel Edge — runs once at survey close
- **Domain:** siliconsays.ai
- **Vercel Preview:** https://siliconsays.vercel.app/
- **Repository:** https://github.com/ljonespwc/siliconsays.git

## Development Workflow
### Division of Responsibilities
**Lance (User) handles:**
- Starting the Next.js dev server (`npm run dev`)
- Deploying code to Vercel (git push, Vercel CLI)
- Manual testing and QA
- Question curation and editorial decisions

**Claude (AI Assistant) handles:**
- Running local builds (`npm run build`, `npx tsc`)
- Code generation and modifications
- Database queries and migrations
- Reading logs and debugging

**Important:** Claude should NOT start dev servers or deploy to production. Claude should focus on builds, tests, and code quality checks.

### Code Simplification Workflow
When using the code-simplifier skill to work through a list of files:

1. Never move to the next file without explicit user approval.
2. **Step 1 — Identify:** Analyze the file for real cleanup opportunities (dead code, deduplication, hoisting pure functions, etc.) without affecting functionality. Present findings to the user.
3. **Step 2 — Apply:** After user approval of which changes to make, apply them using coding agents.
4. **Step 3 — Verify:** Run a local build (`npx tsc --noEmit`) and write high-level tests for the file's pure helper functions to ensure nothing broke.
5. Wait for the user to say "move onto the next" before proceeding.

## Key Architecture Decisions
- **Open-ended only** — no multiple choice, binary, or single-select formats
- **Results hidden until survey close** — response count shown during voting, board revealed after midnight UTC
- **Clustering is a batch job** — runs once at survey close, not real-time
- **Mac Mini never serves public traffic** — serverless-first
- **Private codebase** — NOT open source
