# DealFlow v3.1

Production-grade influencer management, monetization, and dealflow platform.

## Features

- **Profiles** — Three ways to add creators: Auto-Fetch, Paste Replit JSON, or Manual
- **Media Kit Studio** — Auto-populates profile pic + recent post thumbnails from imported JSON
- **Deal Finder** — Brand matching + 2026 market-rate Rate Card
- **Outreach** — Mass email, Deal Terms Builder with money-up-front clauses
- **Pipeline** — Kanban + list view for deal tracking
- **Campaign Mode** — Focused sprint: MTD goal, stale-deal alerts

## The important trick

Instagram blocks Vercel's cloud IPs (datacenter ASN filtering). So Auto-Fetch gets 429 errors. **Replit's IPs aren't blocked**, which is why your Replit scraper works.

**Solution:** use your Replit scraper for the actual scraping, paste the JSON into DealFlow. It's the fastest, most reliable, and entirely free.

See [`HOW-TO-IMPORT-JSON.md`](./HOW-TO-IMPORT-JSON.md) for the 30-second workflow.

## Deploy to Vercel

See [`DEPLOY.md`](./DEPLOY.md).

TL;DR:
1. Run `./setup.sh` (or `setup.bat` on Windows)
2. Create empty GitHub repo at https://github.com/new
3. `git remote add origin https://github.com/YOUR/dealflow.git && git push -u origin main`
4. Import at https://vercel.com/new → Deploy

No API keys required. Media Kit AI analyzer is optional — set `ANTHROPIC_API_KEY` in Vercel env vars to enable it.

## Project structure

```
dealflow/
├── api/
│   ├── scrape.js    Vercel scraper (often hits 429 — JSON import is more reliable)
│   ├── claude.js    Optional Anthropic proxy for Media Kit AI
│   └── health.js    /api/health diagnostic
├── src/
│   ├── App.jsx      Main app (~3,300 lines, 6 tabs)
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Costs

- **Vercel Hobby:** free, 100 GB-hours/month
- **Anthropic API (optional):** ~$0.01-0.03 per Media Kit analysis
- **Replit Social Data Scraper:** free (your existing app)
- **Total to run:** $0
