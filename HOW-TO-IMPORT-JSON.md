# How to Import a Creator Into DealFlow

You have **three ways** to add a creator. Use whichever works.

---

## Method 1 (best) — Paste JSON from your Replit scraper

This is **free, reliable, and always works** — no rate limits, no API keys.

### Steps

1. Open your Replit Social Data Scraper: https://replit.com/@MJT99/Social-Data-Scraper
2. Run it for the creator you want (e.g. `radibarakat`)
3. Your Replit app outputs a JSON file (like the `radibarakat-data.json` you've seen). Open it and **copy everything**.
4. In DealFlow, go to **Profiles** tab
5. Click **📋 Paste Replit JSON**
6. Paste the JSON into the textarea
7. Click **✓ Import Creator**

Within half a second you'll see:
- ✓ Their profile picture (pulled from Instagram's CDN)
- ✓ Last 6 posts with thumbnails, likes, comments, views
- ✓ Real follower count, engagement %, avg likes/comments/views
- ✓ Bio, website, verified badge
- ✓ Auto-detected niche and lifestyle

All of that auto-populates their **Media Kit** too.

### Alternative — upload the JSON file

Instead of pasting, you can click **↑ Upload .json File** and pick the file directly. Same result.

---

## Method 2 — Auto-Fetch (tries the scraper API)

Quick, but unreliable from Vercel because Instagram rate-limits cloud IPs. When it works, it's instant.

1. Profiles tab
2. Enter handle (e.g. `radibarakat`), pick Instagram
3. Click **⚡ Auto-Fetch**

**Possible outcomes:**

| Toast | Meaning | Do next |
|---|---|---|
| `✓ @handle — X followers, Y% engagement` | Works! Done. | Nothing |
| `Instagram rate-limited (429)` | Vercel's IP is blocked by Instagram | Use Method 1 |
| `Profile does not exist` | Typo in handle | Fix the handle |
| `/api/scrape not found` | Deployment broken | Check `git push` included `api/` folder |

---

## Method 3 — Manual entry

Last resort for private accounts or creators without public stats.

1. Profiles tab → click **Or add manually ↓**
2. Fill in what you know (handle is required)
3. Click **✓ Add Profile**

You can always come back and edit.

---

## What gets populated from JSON

The importer is smart — it accepts any of these field names and maps them correctly:

**Required:** `handle` or `username`

**Optional (all auto-mapped):**
- `fullName`, `full_name`, or `name`
- `followers` or `followersCount`
- `engagementPercent` or `engagement`
- `avgViews`, `avgLikes`, `avgComments`
- `email` or `businessEmail`
- `bio` or `biography`
- `location`
- `website` or `externalUrl`
- `profilePictureUrl`, `profile_pic_url_hd`, `profilePicUrlHD`, or `profilePicUrl`
- `isVerified` or `verified`
- `following` or `followsCount`
- `postsCount`
- `recentPosts` — array of `{url, thumbnailUrl, likes, comments, views, caption, postedAt}`
- `platform` — accepts `instagram`, `tiktok`, `youtube`, `twitter`, `x`

Any missing field just gets a default or stays empty. No crashes.

---

## Troubleshooting the JSON paste

**"Invalid JSON — check for typos or missing braces"**
You copied only part of the output. Make sure you got everything from the opening `{` to the closing `}`. If you're copying from a browser view, try right-click → "Save as" to get a proper `.json` file, then use the Upload button instead.

**"JSON is missing 'handle' or 'username' field"**
Your JSON doesn't have a top-level `handle` field. Replit's standard output always includes this — if yours doesn't, you're probably copying a sub-object. Copy the parent.

**Profile picture doesn't show**
Instagram's CDN links expire after ~24 hours. Re-run the scraper and re-import. For a permanent copy, use the Media Kit tab's manual upload to save your own version.
