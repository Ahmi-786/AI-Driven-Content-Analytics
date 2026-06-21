# CreatorLens — AI-Driven Content Analytics — Claude Code Project Bible

> **Read this entire file before touching a single file or tool.**
> Single source of truth for every decision in this project.
> Sibling reference: `C:\HireFlowAI\CLAUDE.md` — fully deployed project by the same team; its proven patterns are imported here.

---

## 1. Project Identity

**CreatorLens** (proposal title: *"AI-Driven Content Analytics Dashboard"*) is an AI-powered analytics and strategy console for YouTube creators and digital brand managers. Built as the second AI course industry project at UMT Lahore. It ingests **public YouTube channel data** (own channel + competitors) and runs seven AI capabilities over it:

1. Automated Performance Reports
2. Keyword Trend Analyzer (niche-specific)
3. AI Engagement Forecasting
4. Automated Storytelling / Script Focus
5. Sentiment Analysis of Audience Comments
6. Thumbnail A/B Test Simulation
7. Competitor Channel Benchmarking

Unlike HireFlow's linear pipeline, CreatorLens is **hub-and-spoke**: a central Supabase datastore fed by a scheduled sync workflow, with independent on-demand AI agents triggered from the dashboard. Results stream back to the UI via Supabase Realtime.

**Status: Phase 0 ✅. Phase 1 ✅. Phase 2 ✅ — all 8 workflows built on ahmad03.app.n8n.cloud (+ 7 SQL RPC helpers), JSON exports in `n8n-workflows/`; user created + wired the 4 credentials (Gemini, webhook Header Auth, YouTube Query Auth, Supabase Custom Auth, Gmail) directly in the node editors. Phase 3 ✅ (web app, commits `8752dc1` + `e4e129f`) — Next.js 16 App Router: Signal design system, marketing landing, Supabase auth, onboarding wizard (channel resolve → niche → competitors → first sync), dashboard shell + live overview, all 7 feature modules (videos, audience, trends, forecast, scripts, thumbnails, competitors) + reports + settings, agent trigger API (`/api/agents/[agent]`), channel-resolve API, Supabase Realtime hooks. `next build` passes clean (18 routes). Phase 4 ⏳ — **deployed to Vercel** (project `ruman03s-projects/creatorlens`, root dir `web/`, all 7 env vars set in Production): live at **https://creatorlens-steel.vercel.app**; landing + login return 200. WF01/WF02 array-guard bug fixed + republished (loose type validation on `Has Videos?`/`Has Comments?` — strict array notEmpty threw on empty values). Remaining for Phase 4: E2E smoke test on the live URL with a real channel (sign up → onboard → watch a sync + agent complete), and set the Supabase Auth Site URL/redirect allowlist to the Vercel domain if email confirmation is enabled.**

**Web app notes (Next.js 16 — read `web/AGENTS.md`):** middleware is `web/proxy.ts` (renamed convention); `params`/`searchParams` are Promises (await them); Server Components by default, `"use client"` for interactivity; Turbopack default. Design tokens in `web/app/globals.css`; agent registry in `web/lib/agents.ts`; YouTube resolver in `web/lib/youtube.ts`; n8n webhook fire in `web/lib/n8n.ts`; server reads in `web/lib/supabase/queries.ts`; Realtime in `web/components/realtime/hooks.ts`. Feature pages follow one pattern: server page fetches latest result + recent runs → client module triggers the agent via `AgentRunButton` and streams results via `useRealtimeRows`/`useRealtimeRuns`.

---

## 1.5. Connected Tools (Use These — Do Not Ask The User To Do It Manually)

| Tool | State | What you do with it |
|---|---|---|
| **n8n MCP** | ✅ Connected — **Muhammad Ahmad Tahir's n8n Cloud account** (personal project id `a5n3r5fm13fKG438`), currently **empty: 0 workflows, 0 credentials**. This is NOT the HireFlowAI instance (ruman.app.n8n.cloud). | Build all 8 workflows here. Always: `get_sdk_reference` → `get_suggested_nodes` → `search_nodes` → `get_node_types` → `validate_node_config` → `validate_workflow` → `create_workflow_from_code` → **`publish_workflow`**. Never skip publish or the active version stays stale. |
| **Supabase MCP** | ✅ Connected — org "Ahmi-786's Org", project **"AI-Driven Content Analytics"** ref `ukaxegkcrgsxeizskrot` (ap-southeast-1). Schema + RLS + Realtime publication + `thumbnails` bucket applied 2026-06-10. Project-scoped URL in `.mcp.json`. | Run all SQL/storage/RLS through the MCP yourself. Service role key is in `web/.env.local` (not readable via MCP — user pasted from dashboard). |
| **GitHub** | git user `ruman03` | Commit and push directly. |
| **Chrome / computer-use MCP** | ✅ Available | Use to create n8n credentials in the n8n editor UI when API keys arrive (the n8n MCP cannot create credentials), and for Vercel/Supabase dashboard steps if needed. |

**n8n credentials (user creates in any node's credential dropdown; Claude then wires by ID via MCP):**
1. ✅ **Google Gemini(PaLM) Api account** (`UsoAwDDRaA3Kjimt`) — created + wired into every model node
2. ✅ **Supabase account** (`YP21CffqxFKdlGcG`, supabaseApi type) — created but UNUSED: the MCP cannot attach predefined credential types to HTTP Request nodes, so all Supabase HTTP nodes were switched to **Custom Auth** (see 5)
3. ⏳ **CreatorLens Webhook Secret** — Header Auth: Name `X-N8N-Secret`, Value = `N8N_WEBHOOK_SECRET` from `web/.env.local` (all 8 webhook trigger nodes)
4. ⏳ **YouTube API Key** — Query Auth: Name `key`, Value = `YOUTUBE_API_KEY` (6 YT nodes in WF01/WF03)
5. ⏳ **Supabase Service Custom Auth** — Custom Auth, JSON field: `{"headers":{"apikey":"<SUPABASE_SERVICE_ROLE_KEY>","Authorization":"Bearer <SUPABASE_SERVICE_ROLE_KEY>"}}` (44 HTTP nodes across all 8 workflows)
6. ⏳ **Gmail CreatorLens** — Gmail OAuth2 sign-in (WF08 "Send Report Email" only)

Once 3–6 exist, Claude attaches them everywhere via `update_workflow setNodeCredential` + publishes all 8 workflows.

---

## 2. Why This Stack (Proposal Corrections — Critical Analysis)

The proposal's tech table is replaced wholesale. Record of what changed and why:

| Proposal said | We build with | Why |
|---|---|---|
| Python (backend logic, API integration) | **n8n Cloud workflows** | Course direction is n8n agents (as in HireFlowAI). A Python backend has no hosting story, duplicates orchestration n8n gives free, and the team already has battle-tested n8n patterns. |
| Scikit-Learn (forecasting models) | **Gemini `gemini-3.1-flash-lite` + statistical baselines in SQL/Code nodes** | Supervised ML needs training data that doesn't exist (cold start: one channel's history is dozens of rows, not thousands). An LLM forecast *grounded in computed channel baselines* (median views, engagement trend slope, niche trend data) is more honest, explainable, and demo-able. |
| Pandas / NumPy | **Postgres SQL aggregates + n8n Code nodes** | Data volume (hundreds of videos, thousands of comments) doesn't justify dataframes; SQL does it where the data lives. |
| Matplotlib | **Recharts in Next.js** | A "dashboard" of static PNGs isn't a dashboard. Interactive, themed, real-time charts in React. |
| YouTube Data API | **YouTube Data API v3 (kept)** — public data only, no OAuth | The one proposal choice that survives. Public endpoints give views/likes/comments/titles for ANY channel — which is exactly what makes competitor benchmarking possible with one API key. Private analytics (CTR, watch time, revenue) require channel-owner OAuth → out of scope. |
| *(unspecified)* UI, DB, auth, hosting | Next.js App Router + Supabase (Postgres/Auth/Storage/Realtime) + Vercel | The proposal omitted all four. Reuse the proven HireFlowAI stack. |

**Decisions on "what to build":**
- ✅ **Web app** — the primary deliverable (the dashboard itself)
- ✅ **8 n8n workflows** (7 features + 1 ingestion backbone)
- 🔶 **Mobile app** — slim Expo companion as Phase 6 stretch goal AFTER web deploy (KPI view, reports, activity feed). Not core: an analytics console is a web-first product.
- ✅ New dedicated Supabase project; n8n on Ahmad Tahir's fresh account (fresh 2,500 exec/month quota, clean separation from HireFlowAI)

---

## 3. Monorepo Structure (planned)

```
AI-Driven Content Analytics/
├── CLAUDE.md
├── Proposal.pdf
├── web/                              # Next.js App Router — Vercel
│   ├── app/
│   │   ├── page.tsx                  # Marketing landing
│   │   ├── (auth)/login, signup      # Supabase Auth
│   │   ├── onboarding/               # Connect channel → niche → competitors → first sync
│   │   ├── dashboard/
│   │   │   ├── page.tsx              # Overview: KPI cards, views trend, top videos, sentiment pulse
│   │   │   ├── videos/ + [id]/       # Video table; detail = metric history + comments + sentiment
│   │   │   ├── audience/             # Sentiment hub (feature 5)
│   │   │   ├── trends/               # Keyword trend analyzer (feature 2)
│   │   │   ├── forecast/             # Forecast studio (feature 3)
│   │   │   ├── scripts/              # Script studio (feature 4)
│   │   │   ├── thumbnails/           # Thumbnail A/B lab (feature 6)
│   │   │   ├── competitors/          # Benchmarking (feature 7)
│   │   │   ├── reports/              # Performance reports (feature 1)
│   │   │   └── settings/
│   │   └── api/
│   │       ├── agents/[agent]/       # POST → insert agent_runs → fire n8n webhook
│   │       └── channels/resolve/     # Resolve @handle/URL via YouTube API (onboarding)
│   ├── components/  (Brand, ThemeToggle, ui/: Icons, KpiCard, RunStatusPill, charts/)
│   └── lib/         (supabase/{client,server,admin}.ts, types.ts, agents.ts, youtube.ts)
├── n8n-workflows/                    # JSON exports — keep in sync after every update
└── mobile/                           # Phase 6 stretch — Expo companion
```

---

## 4. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Web frontend | Next.js App Router + Tailwind | Vercel |
| Charts | Recharts | Themed via CSS vars — never default palette |
| Agent orchestration | n8n Cloud (8 workflows) | Ahmad Tahir's account, via n8n MCP |
| LLM | Google Gemini `gemini-3.1-flash-lite` | All agents incl. vision (thumbnails). n8n Google Gemini credential |
| Data source | YouTube Data API v3 (public, key-only) | No OAuth. 10,000 units/day quota |
| Database | Supabase Postgres (new project) | + Realtime for live run status |
| Auth | Supabase Auth | Email/password |
| Storage | Supabase Storage `thumbnails` bucket | Public-read; uploads scoped per user folder |
| Email | Gmail via n8n | Weekly/on-demand reports |
| Mobile (stretch) | React Native + Expo | Phase 6 |

---

## 5. Database Schema (planned — apply via Supabase MCP in Phase 1)

```sql
-- Own + competitor channels (competitors are rows with is_competitor=true)
create table channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  yt_channel_id text not null,
  handle text, title text, description text, thumbnail_url text,
  niche text,                                   -- user-declared; drives trend agent
  is_competitor boolean default false,
  benchmark_of uuid references channels(id) on delete cascade,  -- set on competitor rows
  subscriber_count bigint, video_count bigint, view_count bigint,
  last_synced_at timestamptz,
  created_at timestamptz default now(),
  unique (user_id, yt_channel_id)
);

create table videos (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  yt_video_id text not null,
  title text not null, description text, thumbnail_url text,
  tags text[], duration_seconds integer, published_at timestamptz,
  created_at timestamptz default now(),
  unique (channel_id, yt_video_id)
);

-- Snapshot per sync → time series for charts
create table video_metrics (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references videos(id) on delete cascade,
  views bigint, likes bigint, comments bigint,
  engagement_rate numeric,                      -- (likes+comments)/nullif(views,0)
  captured_at timestamptz default now()
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references videos(id) on delete cascade,
  yt_comment_id text not null unique,
  author text, text text not null, like_count integer default 0,
  published_at timestamptz,
  sentiment text check (sentiment in ('positive','neutral','negative')),  -- WF02
  sentiment_score numeric,                      -- -1..1, WF02
  created_at timestamptz default now()
);

-- One row per agent invocation; UI subscribes via Realtime
create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  agent text not null check (agent in
    ('channel_sync','sentiment','trend','forecast','script','thumbnail','benchmark','report')),
  status text not null default 'queued' check (status in ('queued','running','succeeded','failed')),
  input jsonb, error text,
  created_at timestamptz default now(),
  finished_at timestamptz
);

-- Agent result tables. result is ALWAYS a JSONB object — never JSON.stringify'd (HireFlowAI lesson).
create table sentiment_summaries (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  video_id uuid references videos(id) on delete cascade,   -- null = channel-level rollup
  result jsonb not null,  -- { distribution, themes[], pain_points[], praised[], summary }
  created_at timestamptz default now()
);

create table keyword_trends (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  niche text not null,
  result jsonb not null,  -- { keywords: [{ keyword, momentum, avg_views, competition, opportunity_score, sample_titles[] }], insights }
  created_at timestamptz default now()
);

create table forecasts (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  topic text not null, proposed_title text,
  result jsonb not null,  -- { predicted_views_low/high, predicted_engagement_rate, confidence, score_0_100, reasoning, comparables[], risks[], recommendations[] }
  created_at timestamptz default now()
);

create table scripts (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  forecast_id uuid references forecasts(id) on delete set null,
  topic text not null,
  result jsonb not null,  -- { titles[], hook, cold_open, outline: [{beat, retention_tactic}], cta, full_script }
  created_at timestamptz default now()
);

create table thumbnail_tests (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  title text not null,
  variant_a_url text not null, variant_b_url text not null,   -- Storage public URLs
  status text not null default 'pending' check (status in ('pending','done','failed')),
  result jsonb,           -- { winner, ctr_estimate_a, ctr_estimate_b, persona_votes[], reasoning, improvements[] }
  created_at timestamptz default now()
);

create table benchmarks (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,        -- own channel
  competitor_channel_id uuid not null references channels(id) on delete cascade,
  result jsonb not null,  -- { stat_comparison, content_gaps[], upload_pattern_insights, what_they_do_better[], action_items[] }
  created_at timestamptz default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels(id) on delete cascade,
  period_start date not null, period_end date not null,
  result jsonb not null,  -- { headline_kpis, wins[], losses[], video_highlights[], sentiment_shift, recommendations[], narrative }
  emailed_to text, emailed_at timestamptz,
  created_at timestamptz default now()
);
```

**RLS:** Enabled on every table. Authenticated users: SELECT/INSERT/UPDATE/DELETE only where the row's channel belongs to them (`channels.user_id = auth.uid()`, child tables via `exists` subquery on channels). n8n writes with **service role** (bypasses RLS). No anon access anywhere (unlike HireFlowAI — there is no candidate-style public flow here).

**Storage:** `thumbnails` bucket, public read; authenticated upload restricted to `{auth.uid()}/...` path prefix.

---

## 6. The Eight n8n Workflows

All on Ahmad Tahir's n8n Cloud (project `a5n3r5fm13fKG438`). Webhook payloads always include `runId` + `channelId`; every workflow's first step sets `agent_runs.status='running'`, last steps set `succeeded`/`failed` (+ `error`). Use a shared header secret `X-N8N-Secret` validated on the webhook node.

| # | Name | Trigger | Feature | What it does |
|---|------|---------|---------|--------------|
| 01 | Channel Sync | Webhook `/channel-sync` + Schedule (every 12h for all channels) | backbone | YouTube API: channel stats → uploads playlist → videos (≤50 recent) → metrics snapshot → top comments (≤100/video for recent 10). Upsert all. Stamps `last_synced_at`. |
| 02 | Sentiment Agent | Webhook `/sentiment-agent` | 5 | Pull unanalyzed comments for video/channel → Gemini batch-classifies (sentiment + score) → update `comments`, write `sentiment_summaries` rollup. |
| 03 | Trend Agent | Webhook `/trend-agent` | 2 | YouTube `search.list` for niche (≤4 searches, see quota budget) → recent high-velocity videos → Gemini extracts trending keywords/topics + opportunity scores → `keyword_trends`. |
| 04 | Forecast Agent | Webhook `/forecast-agent` | 3 | Compute channel baselines in Code node (median views, engagement trend, best upload patterns) + latest `keyword_trends` → Gemini forecasts topic's views range/engagement/confidence with reasoning → `forecasts`. |
| 05 | Script Agent | Webhook `/script-agent` | 4 | Channel voice profile (from recent titles/descriptions) + topic + forecast context → Gemini generates titles, hook, beat outline with retention tactics, full script → `scripts`. |
| 06 | Thumbnail Agent | Webhook `/thumbnail-agent` | 6 | Fetch both variant images from Storage → Gemini vision simulates 5 audience personas voting + CTR estimates + improvement notes → `thumbnail_tests`. |
| 07 | Benchmark Agent | Webhook `/benchmark-agent` | 7 | Own vs competitor stats/videos from DB (competitor synced by WF01) → Gemini gap analysis → `benchmarks`. |
| 08 | Report Agent | Webhook `/report-agent` + Schedule (weekly Mon 09:00 PKT) | 1 | Aggregate period KPIs via SQL, deltas vs previous period, sentiment shift → Gemini writes narrative report → `reports` + Gmail email to user. |

**Workflow IDs (ahmad03.app.n8n.cloud):** WF01 `J5gxVVgojqT6E4Wd`, WF02 `l2EkQ1tjN7lfN2v8`, WF03 `q1p9YZ4v7KVtbzFE`, WF04 `KaLvWIfM7mjW6aj2`, WF05 `mMmkpAQrJGXKnxOz`, WF06 `93wjxhgHNmcKOOzN`, WF07 `04SrVkYH28Ss7mZo`, WF08 `YZiq0eIjeC51bA6Y`. Webhook base: `https://ahmad03.app.n8n.cloud/webhook`. Heavy aggregation lives in Supabase SQL RPCs (`get_unanalyzed_comments`, `apply_comment_sentiments`, `get_channel_baselines`, `get_benchmark_data`, `period_stats`, `get_report_kpis`, `get_report_targets`) — service-role-only, called via PostgREST `/rest/v1/rpc/...`.

### n8n lessons learned on THIS project (do not relearn)
- **The n8n MCP strips/skips credentials on HTTP Request nodes** at create time and `setNodeCredential` rejects predefined types (`supabaseApi`) on them. Fix: HTTP nodes use `authentication: genericCredentialType` + `genericAuthType: httpCustomAuth`; the Custom Auth credential carries both PostgREST headers. Langchain model nodes accept `setNodeCredential googlePalmApi` fine.
- **Publish is blocked until every required credential is attached** — workflows stay drafts until then.
- The MCP bearer token does NOT work on the n8n public REST API (`/api/v1` → 404).

### n8n lessons imported from HireFlowAI (do not relearn these)
- **Never use Structured Output Parser with Gemini.** Use `chainLlm` with `hasOutputParser: false` + a **Code node** that strips ``` ```json ``` fences and unwraps `{ output: {...} }` nesting variants.
- Store JSONB fields as object expressions (`={{ $("Node").item.json }}`) — **never `JSON.stringify(...)`** (double-encodes, breaks web reads).
- After any `update_workflow`, **immediately `publish_workflow`** or the active version stays on the old draft.
- Export every workflow JSON to `n8n-workflows/` after create/update and commit.

---

## 7. Web App — Key Implementation Details

### Agent trigger flow (replaces HireFlow's callback pattern)
1. `POST /api/agents/[agent]` — validates Supabase session + channel ownership, inserts `agent_runs` row (`queued`), fires the n8n webhook with `{ runId, channelId, ...inputs }` + `X-N8N-Secret`.
2. n8n flips status `running` → writes results → `succeeded`/`failed`.
3. UI subscribes to `agent_runs` + result tables via **Supabase Realtime** — no polling, no callback route needed.

### Onboarding
Paste channel URL or `@handle` → `/api/channels/resolve` calls YouTube `channels.list` (by handle/id) server-side → preview card → user declares niche (free text + suggestions) → optionally adds up to 3 competitor channels the same way → triggers WF01 sync → live progress screen → dashboard.

### Dashboard overview assembles
KPI cards (subs, views, engagement rate + deltas), views-over-time area chart (from `video_metrics` snapshots), top/bottom videos, sentiment pulse donut, latest trend keywords, recent agent activity feed.

### Quota guards (enforce in API routes)
- Trend agent: max 1 run per niche per 6h (search.list = 100 units/call).
- Channel sync: manual re-sync max 1/15min per channel.
- Thumbnail uploads: ≤2MB each, jpg/png/webp only.

---

## 8. Design System — "Signal"

Dark-first studio console. Distinctive, not generic-AI-dashboard.

- **Canvas** `#0B0C10`, surface `#13151B`, raised `#1A1D24`, hairline `rgba(255,255,255,.08)`
- **Text** `#F4F2EC`, muted `#9BA0AE`
- **Accent: signal amber** `#FFB224` (primary actions, active states, chart hero series)
- Sentiment: positive `#4ADE80` / neutral `#94A3B8` / negative `#F87171`
- Chart palette: amber `#FFB224`, cyan `#22D3EE`, violet `#A78BFA`, rose `#FB7185`, lime `#A3E635`
- **Type:** Space Grotesk (display/headings), Inter (UI/body), JetBrains Mono (all metrics — `font-variant-numeric: tabular-nums`)
- Light mode via CSS variables + ThemeToggle (port pattern from HireFlowAI)
- **No emojis in UI.** SVG icon set in `components/ui/Icons.tsx`
- Recharts: custom themed components only (gradient area fills, hairline grids, mono tick labels). Never default colors.
- Numbers are the heroes: big tabular KPIs, sparklines, delta chips (▲/▼ as SVG, colored)

---

## 9. Environment Variables

### `web/.env.local`
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
YOUTUBE_API_KEY=                  # server-side only (onboarding resolve)
N8N_BASE_WEBHOOK_URL=             # https://<ahmad-instance>.app.n8n.cloud/webhook
N8N_WEBHOOK_SECRET=
```
n8n side: Gemini credential, YouTube key credential, Supabase service-role credential, Gmail OAuth (see §1.5).

---

## 10. Build Order

```
Phase 0 — Proposal analysis, stack decision, CLAUDE.md     ✅
Phase 1 — Infrastructure                                   ✅
  [x] Supabase project ukaxegkcrgsxeizskrot + .mcp.json + schema + RLS + Realtime + thumbnails bucket
  [x] lib/supabase clients, types.ts, design tokens, proxy.ts auth gate
Phase 2 — n8n workflows                                    ⏳ 8/8 built as drafts
  [x] 7 SQL RPC helper functions (agent_helper_functions migration)
  [x] WF01–WF08 validated + created on ahmad03.app.n8n.cloud, JSON exports committed
  [x] Gemini credential wired into all model nodes
  [ ] User creates 3 remaining credentials (webhook secret, YouTube key, Supabase Custom Auth, + Gmail OAuth for WF08)
  [ ] Claude wires credentials by ID → publish_workflow × 8
Phase 3 — Web app (auth → onboarding → overview → 7 feature modules → agent routes → Realtime)
Phase 4 — Deploy (GitHub push, Vercel + env vars, E2E smoke test with a real channel)
Phase 5 — Hardening (quota guards, empty/error states, report email polish, README)
Phase 6 — Stretch: slim Expo mobile companion (KPIs, reports, activity feed)
```

**Blocked on user:** nothing for Phase 2 build. All keys are in `web/.env.local` (Gemini, YouTube, Supabase URL/publishable/service-role, webhook secret). User will paste credentials into n8n nodes manually in the editor (their n8n view has no Credentials tab) — workflows should be built with clearly named credential placeholders so they're easy to attach. Gmail OAuth (WF08 email) still needs user sign-in in n8n when we get there.

---

## 11. Code Style Rules (carried over from HireFlowAI)

- **TypeScript everywhere. No `any`.** All Supabase row types in `lib/types.ts`.
- **No inline styles.** Tailwind in web, StyleSheet in mobile.
- **Error handling mandatory.** Every async path try/catch; user-facing errors surfaced in UI.
- **No hardcoded strings.** URLs/secrets from env vars only.
- **Service role key** never client-side, never `NEXT_PUBLIC_`.
- **Webhooks** validated via `X-N8N-Secret` header both directions.
- **JSONB results** always objects, never stringified.
- Every n8n workflow change → export JSON to `n8n-workflows/` → commit.

---

## 12. Constraints & Quota Budget

- **YouTube Data API: 10,000 units/day.** Costs: `channels.list`/`videos.list`/`playlistItems.list` = 1 unit, `commentThreads.list` = 1 unit, `search.list` = **100 units**. Budget: WF01 full sync ≈ 15 units/channel → 4 channels × 2/day ≈ 120 units. WF03 capped at 4 searches/run ≈ 400 units. Massive headroom; the only dangerous call is `search.list` — never loop it.
- **n8n Cloud free tier: 2,500 executions/month.** Scheduled syncs ≈ 240/mo + weekly reports + interactive runs → comfortably inside.
- **Supabase free tier:** 500MB DB, 1GB storage. Comments are the growth risk → cap stored comments at 100/video, 10 most recent videos per sync.
- **Gemini flash-lite:** cheap, multimodal (handles thumbnail vision). Keep prompts compact; pass computed baselines, not raw dumps.
- Public-data-only ingestion: no CTR/watch-time/revenue (would need channel-owner OAuth). Forecasts are framed as ranges with confidence — never promise precision the data can't support.
