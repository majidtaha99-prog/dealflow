# DealFlow — Deploy Guide

**Goal:** get DealFlow live on Vercel in ~5 minutes. Then use JSON paste to add creators — it works every time.

---

## What changed in v3.1

You already saw that Auto-Fetch gets "429 rate-limited" on Vercel. That's because Instagram blocks Vercel's datacenter IPs. Your Replit scraper works because its IPs aren't on Instagram's blocklist.

**The fix:** DealFlow v3.1 adds a **"📋 Paste Replit JSON"** button on the Profiles tab. You run your existing Replit scraper, copy the JSON it outputs, paste it into DealFlow. Done.

The imported creator gets:
- Real profile picture (from Instagram CDN)
- Last 6 posts with thumbnails → auto-populated in media kit
- Follower count, engagement %, avg likes/views/comments
- Bio, website, verified badge
- Auto-detected niche

All free. No rate limits. No API keys.

---

## Deploy steps

### Step 1 — Run the setup script

From inside the extracted `dealflow-final` folder:

**Mac/Linux:**
```bash
./setup.sh
```

**Windows:** double-click `setup.bat`

This installs npm packages, initializes git, creates your first commit.

If `./setup.sh` errors with "permission denied":
```bash
chmod +x setup.sh
./setup.sh
```

### Step 2 — Create an empty GitHub repo

1. Go to https://github.com/new
2. Name: `dealflow` (or anything)
3. Private recommended
4. **Don't check** "Add a README" or "Add .gitignore" — we already have them
5. Click **Create repository**

### Step 3 — Push

Replace `YOUR_USERNAME` with your actual GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/dealflow.git
git branch -M main
git push -u origin main
```

When prompted for a password, use a **Personal Access Token**, not your GitHub password:
1. Go to https://github.com/settings/tokens/new
2. Name: `dealflow-deploy`
3. Expiration: 90 days
4. Check the `repo` box
5. Generate token, copy the `ghp_...` value
6. Paste as the password when Terminal asks

### Step 4 — Deploy on Vercel

1. Go to https://vercel.com/new
2. Sign in with GitHub
3. Find your `dealflow` repo → click **Import**
4. Framework: **Vite** (auto-detected)
5. Click **Deploy** → 60 seconds

You'll get a URL like `dealflow-abc123.vercel.app`. Open it.

### Step 5 — (Optional) Media Kit AI

Only needed if you want the AI screenshot analyzer. Skip if you don't.

1. Get a key at https://console.anthropic.com/settings/keys
2. Add $5 credit at https://console.anthropic.com/settings/billing
3. In Vercel project → **Settings → Environment Variables → Add New**
   - Key: `ANTHROPIC_API_KEY`
   - Value: your `sk-ant-...` key
   - Environments: Production, Preview, Development
   - Save
4. **Deployments** tab → latest → ⋯ → **Redeploy** (required for env var to apply)

---

## First creator — import Radi with JSON paste

This takes 20 seconds.

1. Open your Replit Social Data Scraper: https://replit.com/@MJT99/Social-Data-Scraper
2. Run it on `radibarakat` — it outputs JSON
3. Copy the entire JSON output
4. Open your DealFlow app → Profiles tab
5. Click **📋 Paste Replit JSON**
6. Paste
7. Click **✓ Import Creator**

You should see: `✓ @radibarakat imported — 100.5K followers, 6 recent posts`

Click on Radi's card, go to **Media Kit Studio** — his profile pic and 6 post thumbnails are already there. Click **⚡ Generate Media Kit** and you have a finished media kit.

---

## Verify deployment worked

Open in browser:
```
https://YOUR-APP.vercel.app/api/health
```

Should return:
```json
{
  "ok": true,
  "hasAnthropicKey": true or false,
  "notes": [...]
}
```

- 404? → your `api/` folder didn't push to GitHub. Run `git ls-files api/` locally to check
- Works? → deploy is healthy

---

## Troubleshooting

### "JSON is missing handle or username field"

You copied a partial JSON or the wrong level. Make sure you copy from the outermost `{` to the outermost `}`. If your Replit output is nested (e.g. `{"data": {...}}`), only copy the inner object — or improve the exporter.

### "Invalid JSON — check for typos"

Browser copy/paste sometimes mangles quotes. Try using the **↑ Upload .json File** button instead — saves the JSON as a file and uploads it.

### Profile picture doesn't load

Instagram CDN URLs expire after ~24 hours. Either re-run the scraper and re-import, or use Media Kit Studio's manual photo upload to save your own copy.

### Auto-Fetch still says 429

Expected. Vercel IPs are blocked by Instagram. Use JSON paste instead — that's why it exists.

### I want Auto-Fetch to actually work someday

Two options:
1. **Apify free tier** ($5/mo free credit, ~1,900 profiles/month): sign up at https://console.apify.com, get API token, add `APIFY_TOKEN` env var in Vercel, redeploy. The scraper code already supports this — it'll check for the env var automatically.
2. **Self-host on Replit-style IPs** — move `/api/scrape` to a platform whose IPs Instagram doesn't block.

But honestly, JSON paste is faster than either because you can queue up 10 creators in Replit and import them in a row. No rate limits on your side.

---

## Costs

- Vercel Hobby: $0
- Anthropic API (optional): ~$0.01-0.03 per Media Kit analysis
- Replit scraper: $0 (your existing app)

**Total: $0** unless you enable Media Kit AI.
