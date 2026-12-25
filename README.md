<div align="center">

<a href="https://problempool.tech">
  <img src="docs/banner.svg" alt="ProblemPool — Real-World Problem Statements for Builders" width="100%" />
</a>

**Stop building things nobody asked for. Find real problems worth solving.**

[![Live Site](https://img.shields.io/badge/Live-problempool.tech-22D3EE?style=for-the-badge&logo=vercel&logoColor=0B1220)](https://problempool.tech)
[![License: MIT](https://img.shields.io/badge/License-MIT-A3E635?style=for-the-badge&logo=opensourceinitiative&logoColor=0B1220)](LICENSE)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![GSAP](https://img.shields.io/badge/GSAP_3-88CE02?style=for-the-badge&logo=greensock&logoColor=0B1220)](https://gsap.com)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

[Live Site](https://problempool.tech) · [Problem Library](https://problempool.tech/problems) · [Submit a Problem](https://problempool.tech/submit)

</div>

---

## What is ProblemPool?

**ProblemPool is an independent, production-deployed platform — not a final-year academic project.**

It is a curated library of **141 real-world problem statements across 9 global domains**, built for students, developers, hackathon teams, and founders who want to build something that matters instead of another todo app.

Every submission is AI-validated for clarity, feasibility, and originality before it goes live. Each published problem comes with full context, an "I face this too" signal, career-track tags, and **AI-generated build plans** in three flavours:

- 🎯 **Portfolio** — impress recruiters and build a standout resume project
- ⚡ **Hackathon** — scope an idea for a 24-hour sprint
- 🚀 **Startup** — validate and launch a real MVP

The platform is **free to explore by default** — every problem and AI build plan is readable without credits or a card. The original credit and Razorpay billing flow is preserved behind feature flags for when paid mode returns.

<div align="center">
  <a href="https://problempool.tech">
    <img src="public/og-image.png" alt="ProblemPool home page preview" width="100%" />
  </a>
</div>

---

## What we've built so far

ProblemPool has grown from an idea board into a fully deployed product. The latest milestones:

- **Electric Ink redesign** — a dark-first visual identity with a custom design-token system, new logo, favicon, and social share image. A light **Paper Blue** theme is available from the navbar and persisted in `localStorage`.
- **GSAP motion system** — hero entrance timeline, ambient orbs, animated stat count-ups, scroll reveals, card staggers, page entrances, and AI plan reveals. Every animation is skipped under `prefers-reduced-motion`, so content stays fully accessible.
- **Global relaunch** — removed India-specific copy, SEO, legal text, AI prompts, and problem content. The library, domains, and messaging are now built for builders worldwide.
- **Free access by default** — all problems and build plans are free (`FREE_ACCESS_MODE = true`), while the billing UI is hidden (`SHOW_BILLING_UI = false`). Razorpay and credit code remain intact behind the flags.
- **Smarter AI build plans** — one generation produces all three plan contexts, with model fallback, completeness validation, markdown table rendering, print/PDF export, and a shared `build_plan_cache` so repeated requests are instant.
- **SEO overhaul** — per-route and per-problem static HTML with unique titles, descriptions, canonicals, Open Graph/Twitter share previews, and JSON-LD structured data; full sitemap covering every approved problem; `robots.txt`, `llms.txt`, and IndexNow key.
- **Trust and security** — legal pages and welcome emails now match free-access mode, AI references are accurate (Groq + OpenAI GPT-OSS), auth is enforced in edge functions, payments are idempotent, and email templates HTML-escape user input.

---

## Features

### For builders
- Browse **141 curated problems** across **9 domains** and **5 career tracks**
- Read full problem details in a readable layout — context, who faces it, why it matters, difficulty, feasibility, and AI score
- Generate **AI build plans** with tech stack, feature list, MVP scope, timeline, and key risks
- Switch between **Portfolio / Hackathon / Startup** plan contexts and print or save as PDF
- Mark problems with **"I face this too"** to surface real demand
- Search titles and descriptions, and filter by domain, difficulty, or career track
- Sign in with **Google OAuth** or email/password

### For contributors
- Submit problems through a guided multi-step form
- Get instant **AI validation** — quality score, cleaned-up wording, and a readable description preview before you submit
- Track submission status and AI score from your profile

### For admins
- Review the pending queue at `/admin`
- Approve problems into the public library or reject spam and low-quality submissions
- Trigger the weekly digest for opted-in users

### Platform
- **Electric Ink** dark theme (default) + **Paper Blue** light theme, both token-driven
- Responsive layouts down to mobile
- SEO-ready pages with per-route and per-problem metadata, share previews, structured data, and a full sitemap
- Access and billing modes controlled by feature flags — no code deletion required

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript 5 + Vite 5 |
| Styling | Custom CSS design system — Electric Ink / Paper Blue tokens |
| Motion | GSAP 3.15 + ScrollTrigger, with reduced-motion fallbacks |
| Icons | Lucide React |
| Routing | React Router DOM v6 |
| Auth | Supabase Auth — Google OAuth + email/password |
| Database | Supabase (PostgreSQL) with Row Level Security |
| Edge Functions | Supabase Edge Functions (Deno) |
| AI | Groq API — OpenAI GPT-OSS 20B / 120B with fallback |
| Email | Resend — welcome email + weekly digest |
| Payments | Razorpay (preserved behind flags) |
| Hosting | Vercel |
| Analytics | Vercel Web Analytics + Speed Insights (cookieless; production HTTPS only) |
| Error monitoring | Sentry React SDK (optional `VITE_SENTRY_DSN`; PII-scrubbed client errors) |
| SEO | Static route + per-problem share HTML, JSON-LD, full sitemap, robots.txt, llms.txt, IndexNow |

---

## Design system

The UI is built on CSS custom properties in [`src/index.css`](src/index.css), so the whole app can be re-themed from one place.

| Token | Electric Ink (dark, default) | Paper Blue (light) |
|---|---|---|
| Background | `#060A13` | `#F5F8FF` |
| Surface | `#0C1322` | `#FFFFFF` |
| Card | `#121C30` | `#FFFFFF` |
| Border | `#1E2D47` | `#D7E2F5` |
| Text | `#E8EEF9` | `#0B1220` |
| Muted text | `#93A4BF` | `#4B5B75` |
| Primary | `#22D3EE` | `#0E7490` |
| CTA | `#A3E635` (lime) | `#0B1220` (ink) |
| Success | `#34D399` | `#047857` |

- Headings use **Plus Jakarta Sans**, body copy uses **Inter**.
- Dark is the default theme; the choice is stored in `localStorage` under `pp-theme`.
- A tiny pre-paint script in [`index.html`](index.html) applies the saved theme before React loads, preventing a flash of the wrong theme.
- `meta[name="theme-color"]` updates dynamically for mobile browser chrome.

---

## How the AI works

### Problem validation
1. A signed-in user submits a problem through `/submit`.
2. The `validate-problem` edge function calls Groq (`openai/gpt-oss-20b`) to score clarity, market potential, feasibility, and originality, reframe the description into a clear readable format, and flag spam or gibberish submissions.
3. The submission lands in the admin queue as **pending** and is only published after approval.
4. AI endpoints are rate limited per user through a DB-backed RPC (`validate-problem`: 10 requests / 10 minutes; `unlock-problem`: 10 AI build plans / hour, cached plans are never counted).

### Build plans
1. `unlock-problem` receives an `ai_build` request.
2. It first checks `build_plan_cache` by `problem_id` — in free mode, a complete cached plan is returned instantly with no Groq call.
3. On a cache miss, it generates all three plan contexts in one call, falling back across `openai/gpt-oss-20b` → `openai/gpt-oss-120b` → `qwen/qwen3.8-27b`.
4. A plan is only cached if all three sections exist and each reaches its **Key Risks** section — incomplete or truncated plans are never allowed to poison the cache.
5. In paid mode, credits are deducted once per user/problem and automatically refunded if generation fails.

---

## Access modes & feature flags

| Flag | Where | Default | Effect |
|---|---|---|---|
| `FREE_ACCESS_MODE` | [`src/config/features.ts`](src/config/features.ts) | `true` | Disables credit gates; all problems and AI build plans are free |
| `SHOW_BILLING_UI` | [`src/config/features.ts`](src/config/features.ts) | `false` | Hides credit packs, buy tabs, and credit chips; Razorpay code stays intact |
| `FREE_MODE` | Supabase secret | unset → `true` | Edge functions skip credit checks/deductions and serve cached plans free |
| `SHOW_BILLING_UI` | Supabase secret | unset → `false` | Welcome email uses free-access copy; set `true` for credit copy |

**To restore the paid experience** without deleting anything: set `FREE_ACCESS_MODE=false` and `SHOW_BILLING_UI=true` in `src/config/features.ts`, and set `FREE_MODE=false` plus `SHOW_BILLING_UI=true` as Supabase secrets.

The preserved credit rules are: **100 free credits on signup**, **10 credits to unlock a problem**, and **15 credits per AI build plan**. Top-up packs are Basic (100 credits), Standard (300), and Pro (700) via Razorpay.

---

## Project structure

```text
problempool/
├── src/
│   ├── components/        DomainCard, Footer, Navbar, ProblemCard,
│   │                      SkeletonCard, ErrorBoundary
│   ├── config/            features.ts — free access + billing flags
│   ├── hooks/             useCredits.ts
│   ├── lib/               analytics, animations, auth, markdown, monitoring,
│   │                      plan, privacy, redirect, relatables, seo, supabase,
│   │                      theme, toast
│   ├── pages/             Admin, Auth, Landing, PrivacyPolicy,
│   │                      ProblemDetail, Problems, Profile, Submit,
│   │                      TermsOfService
│   ├── types/             shared TypeScript types + credit packs
│   ├── App.tsx
│   ├── index.css          Electric Ink / Paper Blue design tokens
│   └── main.tsx
├── supabase/
│   ├── functions/         validate-problem, unlock-problem,
│   │                      razorpay-create-order, verify-payment,
│   │                      razorpay-webhook, send-welcome-email,
│   │                      send-weekly-digest
│   │   └── _shared/       CORS + rate-limit helpers for edge functions
│   └── migrations/        RLS, payment idempotency + rate-limit SQL
├── scripts/
│   └── generate-seo-pages.mjs
├── public/                favicon, logo, og-image, robots, sitemap fallback,
│                          llms.txt, IndexNow key
├── docs/
│   └── banner.svg         animated README banner
├── .env.example
├── .eslintrc.cjs
├── LICENSE
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

---

## Run locally

### Prerequisites

- **Node.js 20.19+** (22 LTS recommended)
- A **Supabase** project with the ProblemPool schema and RLS policies
- A **Groq API key**
- Optional: Razorpay test account (paid mode) and Resend account (emails)

### Frontend

```bash
git clone https://github.com/YousufAIML/problempool.git
cd problempool
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
VITE_APP_URL=http://localhost:5173
VITE_APP_NAME=ProblemPool
VITE_ADMIN_EMAIL=you@example.com

# Optional — error monitoring is disabled when these are empty.
VITE_SENTRY_DSN=
VITE_SENTRY_ENVIRONMENT=production
VITE_SENTRY_RELEASE=
```

Then start the dev server:

```bash
npm run dev
```

Other scripts:

```bash
npm run build      # type-check + production build + static SEO pages + full sitemap
npm run preview    # serve the production build
npm run lint       # ESLint (TypeScript + React rules)
npm test           # Vitest smoke tests (markdown/XSS, redirects, plans, flags, telemetry privacy)
npm run test:watch # Vitest in watch mode
```

> `VITE_*` variables are **compiled into the browser bundle** and are public by design. Never put service-role keys, Groq keys, Resend keys, Razorpay secrets, or webhook secrets in a `VITE_` variable.

### Edge function secrets

Set these in the Supabase dashboard or with the Supabase CLI:

```bash
supabase secrets set GROQ_API_KEY=...
supabase secrets set RESEND_API_KEY=...
supabase secrets set CRON_SECRET=...
supabase secrets set FREE_MODE=true
supabase secrets set SHOW_BILLING_UI=false

# Browser origins allowed to call edge functions (comma-separated).
# Unset defaults to production + localhost dev/preview origins.
supabase secrets set ALLOWED_ORIGINS="https://problempool.tech,https://www.problempool.tech,http://localhost:3000"

# Only needed when paid mode is enabled
supabase secrets set RAZORPAY_KEY_ID=...
supabase secrets set RAZORPAY_KEY_SECRET=...
supabase secrets set RAZORPAY_WEBHOOK_SECRET=...
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically to hosted edge functions. Keep every server-side secret in Supabase/Vercel — never in the repo.

### Database migrations

Apply the SQL migrations in `supabase/migrations/` before deploying the updated edge functions. Run them in the Supabase Dashboard → SQL Editor (or `supabase db push` if your project is linked):

- `20261222_fix_relatables_rls.sql` — locks `relatables` rows to each user and adds the `get_relatable_counts` RPC used by the UI.
- `20261222_ai_rate_limits.sql` — adds the `ai_rate_limits` table and `check_ai_rate_limit` RPC used to rate-limit AI endpoints.
- `20261222_restrict_problem_columns.sql` — revokes blanket browser `SELECT` on `public.problems` and grants only public metadata columns, hiding the internal `embedding` column. Apply after the updated frontend is deployed (all frontend queries now select explicit columns).
- `20261222_remove_low_quality_problems.sql` — removes five low-quality approved submissions with garbled or generic template copy.

Until `20261222_ai_rate_limits.sql` is applied, the edge functions fail open and log a warning so AI requests continue working.

`send-weekly-digest` accepts either the scheduler's `x-cron-secret` header or an admin user JWT from the `/admin` button (admin emails come from the `ADMIN_EMAILS` Supabase secret, defaulting to the configured admin account).

### Deploy edge functions

```bash
supabase functions deploy validate-problem
supabase functions deploy unlock-problem
supabase functions deploy razorpay-create-order
supabase functions deploy verify-payment
supabase functions deploy razorpay-webhook
supabase functions deploy send-welcome-email
supabase functions deploy send-weekly-digest
```

---

## Deployment

- **Frontend:** deploy on Vercel with build command `npm run build` and output directory `dist`. `vercel.json` handles SPA rewrites and security headers.
- **Static SEO pages:** `npm run build` generates `/problems`, `/submit`, `/privacy`, `/terms`, and one share-ready `index.html` per approved problem under `/problems/<id>/`, plus a full `sitemap.xml` including every approved problem. The build fetches approved problems from Supabase using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (from `.env.local` locally or Vercel env vars); if unavailable, the build still succeeds with the static routes and fallback sitemap. Newly approved problems get their own static share page on the next build/deploy.
- **Environment variables:** add only `VITE_*` values in Vercel; add all server secrets in Supabase.
- **Supabase Auth:** add your production URL and `/auth` redirect URL to the allowed redirect list.

### Analytics & error monitoring

The app is wired for two free, no-credit-card providers:

1. **Vercel Web Analytics + Speed Insights** — open the Vercel project → **Analytics** → enable Web Analytics, then **Speed Insights** → enable. No env var is required. Production HTTPS builds load the first-party scripts; localhost/preview dev skips them. Page paths are recorded with query strings stripped.
2. **Sentry** — create a free React/JavaScript project at [sentry.io](https://sentry.io), copy the project DSN, and add `VITE_SENTRY_DSN` to Vercel Production environment variables (optionally set `VITE_SENTRY_ENVIRONMENT=production` and `VITE_SENTRY_RELEASE=<commit-sha>`), then redeploy. Local dev and builds without a valid DSN leave Sentry disabled.

Custom analytics events are instrumented for the core funnel: `auth_signup_submitted`, `auth_signed_in`, `auth_oauth_started`, `problem_validated`, `problem_submitted`, `ai_build_plan_generated`, and `ai_build_plan_exported` (public problem IDs/domain slugs only — no titles, descriptions, search text, or emails). Note that Vercel custom events require a Pro or Enterprise plan; on Hobby, page views and Speed Insights still work and custom events are simply not surfaced in the dashboard.

Error reporting scrubs payloads before they leave the browser (`src/lib/privacy.ts` and `src/lib/monitoring.ts`): no user/account identifiers, cookies, auth headers, referrer/query strings, form input events, request bodies, or stack-frame variables are sent. Only error message, sanitized stack/component stack, sanitized route path, and high-level breadcrumbs are collected. CSP in `vercel.json` allows `https://*.sentry.io` for ingest.

---

## Admin panel

The moderation queue lives at `/admin` and is restricted to configured admin emails.

1. Update `ADMIN_EMAILS` in [`src/components/Navbar.tsx`](src/components/Navbar.tsx).
2. Update `adminEmail` in [`src/pages/Admin.tsx`](src/pages/Admin.tsx).
3. Enforce the same restriction in Supabase RLS — client-side checks are for UX, not security.

---

## Domains

`AgriTech` · `CleanTech` · `EdTech` · `FinTech` · `GovTech` · `HealthTech` · `Logistics` · `RetailTech` · `SocialImpact`

---

## Contributing

Contributions, ideas, and problem suggestions are welcome. Open an issue or submit a pull request.

Before opening a PR:

```bash
npm run lint
npm test
npm run build
```

Please do not commit `.env.local`, API keys, or any production credentials.

## Security

Found a vulnerability? Email **mohammedyousuf8505@gmail.com** instead of opening a public issue. Secrets belong in Supabase/Vercel dashboards, never in source control.

---

## License

Released under the [MIT License](LICENSE). You are free to use, modify, and distribute this project with attribution.

---

## Author

**Mohammed Yousuf** — Creator & Maintainer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mohammed-yousuf-a75a76299/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/MohammedYousufCode)

---

<div align="center">

*© 2026 ProblemPool · Open source under the MIT License.*

</div>
