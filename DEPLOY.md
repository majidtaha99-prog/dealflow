# DealFlow — Step-by-Step Deploy Guide

**Goal:** get Auto-Fetch and Media Kit AI both working on a live Vercel URL in under 10 minutes.

---

## What changed in this version

Your previous version failed silently — Auto-Fetch said "Couldn't auto-fetch" and Media Kit AI said "Analysis failed" with no clue why.

**This version surfaces the real error in the toast** (and full details in browser console). You'll see things like:

- `⚠️ /api/scrape not found — are you running vercel dev locally, or is the deploy live?` → your routes aren't deployed
- `⚠️ ANTHROPIC_API_KEY not set on Vercel` → missing env var
- `Instagram is rate-limiting (429). Try again in a few minutes.` → temporary, not your fault

I also added a `/api/health` diagnostic endpoint you can visit in a browser to instantly verify everything is wired up.

---

## Files in this bundle

```
App.jsx              → src/App.jsx          (replace your existing one)
api/scrape.js        → api/scrape.js        (IG/TikTok/YT/X scraper)
api/claude.js        → api/claude.js        (Anthropic proxy)
api/health.js        → api/health.js        (diagnostic endpoint — NEW)
vercel.json          → vercel.json          (function timeouts — NEW)
```

---

## Deploy steps (from scratch)

### Step 1 — Get your Anthropic API key

1. Go to <https://console.anthropic.com/>
2. Sign in → **Settings → API Keys → Create Key**
3. Name it `dealflow-vercel`, copy the `sk-ant-...` value somewhere safe

You need this for the Media Kit AI analyzer only. Auto-Fetch works without it.

### Step 2 — Put the files in your repo

From the folder where you extracted this bundle:

```bash
cd /path/to/your/dealflow-repo

# Replace the main app
cp /path/to/App.jsx src/App.jsx

# Create the api folder and drop in the three functions
mkdir -p api
cp /path/to/api/scrape.js api/scrape.js
cp /path/to/api/claude.js api/claude.js
cp /path/to/api/health.js api/health.js

# Drop in vercel.json at the project root
cp /path/to/vercel.json vercel.json
```

Your repo layout should now look like:

```
dealflow-repo/
├── api/
│   ├── scrape.js
│   ├── claude.js
│   └── health.js
├── src/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json       ← NEW
└── vite.config.js
```

### Step 3 — Commit and push

```bash
git add .
git commit -m "DealFlow v3 — working Auto-Fetch + Media Kit AI"
git push
```

### Step 4 — Deploy to Vercel

**If you already have the project on Vercel:** pushing triggers a deploy. Skip to Step 5.

**First time:**

1. Go to <https://vercel.com/new>
2. Import your GitHub repo
3. Framework preset: **Vite** (auto-detected)
4. Click **Deploy** — it'll take ~60 seconds
5. Note your URL, e.g. `dealflow-abc123.vercel.app`

### Step 5 — Add the ANTHROPIC_API_KEY env var

1. In Vercel dashboard → your project → **Settings → Environment Variables**
2. Click **Add New**
3. Key: `ANTHROPIC_API_KEY`
4. Value: paste your `sk-ant-...` key from Step 1
5. Apply to: **Production, Preview, Development** (check all three)
6. Click **Save**

### Step 6 — Redeploy so the env var takes effect

**Important:** env vars added after a deploy don't apply to that deploy. You must redeploy.

1. Go to **Deployments** tab
2. Click the `⋯` menu on the latest deployment → **Redeploy**
3. Wait ~60 seconds

### Step 7 — Verify everything works

**Test 1 — Health check (instant diagnostic)**

Open in your browser:
```
https://your-app.vercel.app/api/health
```

You should see:
```json
{
  "ok": true,
  "hasAnthropicKey": true,
  "notes": ["✓ ANTHROPIC_API_KEY is set — Media Kit AI should work."]
}
```

- `hasAnthropicKey: false`? → Go back to Step 5 and Step 6
- Get a 404? → Your `api/` folder isn't being deployed. Check your git commit actually included it

**Test 2 — Auto-Fetch a real profile**

Open your app. On the Profiles tab:

1. Enter `radibarakat` in the handle field
2. Platform: Instagram
3. Click **⚡ Auto-Fetch Profile**
4. Within ~5 seconds you should see toast: `✓ @radibarakat — 14.2K followers, 5.8% engagement`

**If it fails, the toast tells you exactly why.** Examples:

| Toast says | Meaning |
|---|---|
| `✓ @handle — X followers` | Working 🎉 |
| `@handle — Profile does not exist on Instagram` | Typo in handle |
| `Instagram is rate-limiting (429)` | Wait 5 minutes, try again |
| `⚠️ /api/scrape not found` | `api/` folder didn't deploy |
| `Scrape failed: ...` | Other — check Vercel function logs |

**Test 3 — Media Kit AI**

1. Select the influencer you just added
2. Go to **Media Kit** tab
3. Upload an Instagram Insights / TikTok Analytics screenshot
4. Click **🧠 Analyze with AI**
5. Within ~30 seconds, fields auto-populate with extracted data

---

## Troubleshooting

### "⚠️ /api/scrape not found" or "⚠️ /api/claude not found"

Your `api/` folder isn't in the deploy. Check:

```bash
git ls-files api/
```

Should show all 3 files. If empty, run:

```bash
git add api/
git commit -m "Add api folder"
git push
```

### "ANTHROPIC_API_KEY not set"

Even after setting it and redeploying, verify with `/api/health`. If it still says `hasAnthropicKey: false`:

1. Check env var is spelled exactly `ANTHROPIC_API_KEY` (no typos, no quotes)
2. Ensure it's applied to **Production** environment
3. Trigger a fresh deploy: **Deployments → ⋯ → Redeploy**

### Instagram returns 429 repeatedly

Instagram rate-limits by IP. Vercel's serverless functions run on shared IPs that sometimes get flagged. Options:

1. Wait 10-15 minutes, try again
2. Try a different handle to see if it's just that profile
3. As a workaround, use manual entry with "Or add manually ↓"

### Local dev — how to test `/api/*` locally

Plain `npm run dev` does **not** serve `/api/*` routes. Use Vercel's local dev server:

```bash
npm install -g vercel      # one-time
cd your-repo
vercel login               # one-time
vercel link                # one-time, picks your project
vercel env pull            # one-time, pulls env vars locally
vercel dev                 # every time — replaces npm run dev
```

Now `http://localhost:3000/api/health` works.

### Check function logs for deeper debugging

Vercel dashboard → your project → **Logs** tab. Filter by `/api/scrape` or `/api/claude`. You'll see every request, its response time, and any stack traces.

---

## Cost

- **Vercel Hobby plan:** free. 100 GB-hours of function runtime/month = ~500K Auto-Fetch calls, way more than you'll use.
- **Anthropic API:** pay-per-use. Media Kit AI uses `claude-sonnet-4` at about $0.01-0.03 per analysis (5 screenshots). Budget ~$5-10/month for heavy use.

---

## What's in the UI now

| Tab | What's there |
|---|---|
| **Profiles** | Auto-Fetch (real `/api/scrape`) + manual add + profile cards |
| **Media Kit** | Screenshot upload, AI analyzer (real `/api/claude`), full media kit preview |
| **Deal Finder** | Rate Card Panel (2026 pricing) + brand matching + email draft generator |
| **Outreach** | Brand lookup, **Deal Terms Builder**, mass email templates, contact CSV import |
| **Pipeline** | Kanban + list view for deal tracking |
| **Campaign** | Focused sprint view: one creator, MTD earned vs $5K goal, stale-deal alerts |

Open `https://your-app.vercel.app/api/health` any time to verify deployment health.
