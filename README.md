# DealFlow v3

Production-grade influencer management, monetization, and dealflow platform.

## Features

- **Profiles** — Auto-Fetch from Instagram/TikTok/YouTube via `/api/scrape`
- **Media Kit Studio** — Screenshot upload + AI analyzer via Claude Sonnet 4
- **Deal Finder** — Brand matching + 2026 market-rate Rate Card
- **Outreach** — Mass email, Deal Terms Builder with money-up-front clauses
- **Pipeline** — Kanban + list view for deal tracking
- **Campaign Mode** — Focused sprint: MTD goal, stale-deal alerts, one-click bumps

## Quick start — deploy to Vercel

See [`DEPLOY.md`](./DEPLOY.md) for the full walkthrough.

TL;DR:
1. `git push` this repo to GitHub
2. Import it on [vercel.com/new](https://vercel.com/new)
3. Add `ANTHROPIC_API_KEY` in Settings → Environment Variables
4. Redeploy once (required for env var to apply)
5. Visit `/api/health` to verify everything is live

## Local development

```bash
npm install
npm install -g vercel
vercel login
vercel link
vercel env pull   # pulls ANTHROPIC_API_KEY to .env.local
vercel dev        # serves frontend + /api/* routes
```

Plain `npm run dev` does NOT serve `/api/*` — you must use `vercel dev`.

## Project structure

```
dealflow/
├── api/
│   ├── scrape.js    Instagram/TikTok/YouTube/Twitter scraper (no key needed)
│   ├── claude.js    Anthropic API proxy (needs ANTHROPIC_API_KEY)
│   └── health.js    Diagnostic — visit /api/health to verify deployment
├── src/
│   ├── App.jsx      Main app (all 6 tabs, ~3,100 lines)
│   └── main.jsx     React root
├── index.html
├── package.json
├── vercel.json      Function timeouts
└── vite.config.js
```

## Costs

- **Vercel Hobby:** free, 100 GB-hours/month
- **Anthropic API:** ~$0.01-0.03 per Media Kit analysis, ~$5-10/month heavy use
