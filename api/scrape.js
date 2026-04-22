// api/scrape.js — Vercel serverless function
// Real profile scraping for Instagram, TikTok, YouTube, Twitter.
// Drop this into your Vercel repo at /api/scrape.js and redeploy.
//
// Frontend calls:  POST /api/scrape  { handle: "radibarakat", platform: "instagram" }
// Returns the ScrapedProfileData shape the rest of DealFlow expects.

export default async function handler(req, res) {
  // CORS for local testing
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  // Accept both POST (from the app) and GET (for easy browser debugging).
  // Example debug URL: /api/scrape?handle=radibarakat&platform=instagram
  let handle, platform;
  if (req.method === "POST") {
    ({ handle, platform = "instagram" } = req.body || {});
  } else if (req.method === "GET") {
    handle = req.query?.handle;
    platform = req.query?.platform || "instagram";
  } else {
    return res.status(405).json({ error: "Use POST or GET" });
  }

  if (!handle) return res.status(400).json({ error: "handle required" });

  const cleanHandle = String(handle).replace(/^@/, "").trim();
  if (!cleanHandle) return res.status(400).json({ error: "handle cannot be empty" });

  try {
    let data;
    if (platform === "instagram") data = await scrapeInstagram(cleanHandle);
    else if (platform === "tiktok") data = await scrapeTikTok(cleanHandle);
    else if (platform === "youtube") data = await scrapeYouTube(cleanHandle);
    else if (platform === "twitter" || platform === "x") data = await scrapeTwitter(cleanHandle);
    else return res.status(400).json({ error: `platform "${platform}" not supported` });

    return res.status(200).json(data);
  } catch (err) {
    const msg = err?.message || "Failed to scrape profile";
    const code = /not found|does not exist|private|could not be fetched/i.test(msg) ? 404
      : /rate-limit/i.test(msg) ? 429
      : 500;
    return res.status(code).json({ error: msg });
  }
}

// ============================================================
// INSTAGRAM — uses internal web_profile_info endpoint
// This is the key insight from the Replit build. The x-ig-app-id
// header is the public app ID Instagram's own web frontend uses,
// so the API returns real JSON instead of the login wall.
// ============================================================
async function scrapeInstagram(username) {
  const url = `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`;

  // Try multiple UA variants — Instagram sometimes rate-limits one.
  const userAgents = [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Instagram 269.0.0.18.75 (iPhone14,3; iOS 16_6; en_US; en; scale=3.00; 1284x2778; 420604403) AppleWebKit/420+",
  ];

  let resp;
  let lastError = "Instagram fetch failed";
  let lastStatus = null;

  for (const ua of userAgents) {
    try {
      resp = await fetch(url, {
        headers: {
          "User-Agent": ua,
          "x-ig-app-id": "936619743392459",
          "x-asbd-id": "129477",
          "x-requested-with": "XMLHttpRequest",
          "Accept": "*/*",
          "Accept-Language": "en-US,en;q=0.9",
          "Referer": `https://www.instagram.com/${username}/`,
        },
      });
      if (resp.ok) break;
      lastStatus = resp.status;
      lastError = `Instagram returned ${resp.status}`;
    } catch (e) {
      lastError = e.message;
    }
  }

  if (!resp || !resp.ok) {
    // 404 = profile doesn't exist. 401/403 = login wall (rate-limited or blocked).
    if (lastStatus === 404) throw new Error(`Profile "@${username}" does not exist on Instagram`);
    if (lastStatus === 401 || lastStatus === 403) throw new Error(`Instagram is rate-limiting requests from this IP (${lastStatus}). Try again in a few minutes.`);
    throw new Error(lastError);
  }

  const json = await resp.json();
  const user = json?.data?.user;
  if (!user) throw new Error(`Profile "@${username}" not found or is private`);

  const followers = user.edge_followed_by?.count ?? null;
  const following = user.edge_follow?.count ?? null;
  const postsCount = user.edge_owner_to_timeline_media?.count ?? null;
  const bio = user.biography ?? "";
  const fullName = user.full_name || null;
  const isVerified = user.is_verified ?? null;

  let website = user.external_url || null;
  if (!website && Array.isArray(user.bio_links) && user.bio_links.length > 0) {
    website = user.bio_links[0]?.url || null;
  }

  const profilePictureUrl = user.profile_pic_url_hd || user.profile_pic_url || null;

  const edges = user.edge_owner_to_timeline_media?.edges ?? [];
  const recentPosts = edges.slice(0, 6).map(edge => {
    const node = edge.node;
    const likes = node.edge_media_preview_like?.count ?? null;
    const comments = node.edge_media_to_comment?.count ?? null;
    const views = node.video_view_count ?? null;
    const thumbnail = node.thumbnail_src || node.display_url || null;
    const timestamp = node.taken_at_timestamp
      ? new Date(node.taken_at_timestamp * 1000).toISOString()
      : null;
    const caption = node.edge_media_to_caption?.edges?.[0]?.node?.text ?? null;
    return {
      url: node.shortcode ? `https://www.instagram.com/p/${node.shortcode}/` : null,
      thumbnailUrl: thumbnail,
      likes, comments, views,
      caption: caption ? String(caption).slice(0, 200) : null,
      postedAt: timestamp,
    };
  });

  // Engagement math from last 6 posts
  const postsWithData = recentPosts.filter(p => p.likes != null);
  const totalLikes = postsWithData.reduce((s, p) => s + (p.likes ?? 0), 0);
  const totalComments = postsWithData.reduce((s, p) => s + (p.comments ?? 0), 0);
  const totalViews = recentPosts.reduce((s, p) => s + (p.views ?? 0), 0);
  const avgLikes = postsWithData.length ? Math.round(totalLikes / postsWithData.length) : null;
  const avgComments = postsWithData.length ? Math.round(totalComments / postsWithData.length) : null;
  const hasViews = recentPosts.some(p => p.views != null);
  const avgViews = hasViews ? Math.round(totalViews / recentPosts.length) : null;
  const engagementPercent =
    avgLikes != null && avgComments != null && followers
      ? parseFloat((((avgLikes + avgComments) / followers) * 100).toFixed(2))
      : null;

  return {
    handle: username,
    fullName,
    platform: "instagram",
    niche: guessNiche(bio, fullName ?? ""),
    lifestyle: guessLifestyle(bio, followers),
    followers, engagementPercent, avgViews, avgLikes, avgComments,
    email: extractEmailFromBio(bio),
    location: user.city_name || null,
    website,
    bio: bio || null,
    profilePictureUrl,
    isVerified,
    following,
    postsCount,
    recentPosts,
  };
}

// ============================================================
// TIKTOK — parses the JSON-in-HTML blob TikTok ships with every profile
// ============================================================
async function scrapeTikTok(handle) {
  const html = await fetchHtml(`https://www.tiktok.com/@${encodeURIComponent(handle)}`);
  if (!html || html.length < 500) throw new Error(`Could not fetch TikTok @${handle}`);

  const followerMatch = html.match(/"followerCount":"?(\d+)"?/);
  const followingMatch = html.match(/"followingCount":"?(\d+)"?/);
  const heartMatch = html.match(/"heartCount":"?(\d+)"?/);
  const videoCountMatch = html.match(/"videoCount":"?(\d+)"?/);
  const nicknameMatch = html.match(/"nickname":"([^"]+)"/);
  const bioMatch = html.match(/"signature":"([^"]+)"/);
  const verifiedMatch = /"verified":true/.test(html);
  const avatarMatch = html.match(/"avatarLarger":"([^"]+)"/);
  const uniqueIdMatch = html.match(/"uniqueId":"([^"]+)"/);

  const followers = followerMatch ? parseInt(followerMatch[1]) : null;
  const fullName = nicknameMatch ? decodeUnicode(nicknameMatch[1]) : null;
  const bio = bioMatch ? decodeUnicode(bioMatch[1]) : null;
  const following = followingMatch ? parseInt(followingMatch[1]) : null;
  const postsCount = videoCountMatch ? parseInt(videoCountMatch[1]) : null;
  const profilePictureUrl = avatarMatch
    ? decodeUnicode(avatarMatch[1].replace(/\\\//g, "/"))
    : null;
  const resolvedHandle = uniqueIdMatch ? uniqueIdMatch[1] : handle;

  if (!followers && !fullName) throw new Error(`TikTok profile "@${handle}" not found or is private`);

  const totalLikes = heartMatch ? parseInt(heartMatch[1]) : null;
  const avgLikes = totalLikes && postsCount ? Math.round(totalLikes / postsCount) : null;
  const bioStr = bio ?? "";

  return {
    handle: resolvedHandle,
    fullName,
    platform: "tiktok",
    niche: guessNiche(bioStr, fullName ?? ""),
    lifestyle: guessLifestyle(bioStr, followers),
    followers,
    engagementPercent: null,
    avgViews: null, avgLikes, avgComments: null,
    email: extractEmailFromBio(bioStr),
    location: null, website: null,
    bio, profilePictureUrl,
    isVerified: verifiedMatch,
    following, postsCount,
    recentPosts: [],
  };
}

// ============================================================
// YOUTUBE — parses og:meta tags + subscriberCountText
// ============================================================
async function scrapeYouTube(handle) {
  const url = handle.startsWith("UC") || handle.startsWith("channel")
    ? `https://www.youtube.com/channel/${encodeURIComponent(handle)}`
    : `https://www.youtube.com/@${encodeURIComponent(handle)}`;
  const html = await fetchHtml(url);
  if (!html || html.length < 500) throw new Error(`Could not fetch YouTube @${handle}`);

  const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/);
  const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
  const imageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"/);
  const subMatch = html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"/);
  const videoCountMatch = html.match(/"videosCountText":\{"runs":\[\{"text":"([^"]+)"/);
  const verifiedMatch = /"isVerified":true/.test(html);

  const fullName = titleMatch ? titleMatch[1].replace(" - YouTube", "").trim() : null;
  const bio = descMatch ? descMatch[1] : null;
  if (!fullName) throw new Error(`YouTube channel "@${handle}" not found`);

  let subscriberCount = null;
  if (subMatch) {
    const subText = subMatch[1];
    const num = parseFloat(subText.replace(/[^0-9.]/g, ""));
    if (subText.includes("M")) subscriberCount = Math.round(num * 1_000_000);
    else if (subText.includes("K")) subscriberCount = Math.round(num * 1_000);
    else subscriberCount = Math.round(num);
  }

  const postsCount = videoCountMatch ? parseNumber(videoCountMatch[1]) : null;
  const bioStr = bio ?? "";

  return {
    handle, fullName, platform: "youtube",
    niche: guessNiche(bioStr, fullName),
    lifestyle: guessLifestyle(bioStr, subscriberCount),
    followers: subscriberCount,
    engagementPercent: null, avgViews: null, avgLikes: null, avgComments: null,
    email: extractEmailFromBio(bioStr),
    location: null,
    website: canonicalMatch ? canonicalMatch[1] : null,
    bio, profilePictureUrl: imageMatch ? imageMatch[1] : null,
    isVerified: verifiedMatch, following: null, postsCount,
    recentPosts: [],
  };
}

// ============================================================
// TWITTER — very limited, X blocks most server-side access
// ============================================================
async function scrapeTwitter(handle) {
  const html = await fetchHtml(`https://twitter.com/${encodeURIComponent(handle)}`);
  const nameMatch = html.match(/<title>([^(<]+)/);
  const descMatch = html.match(/<meta property="og:description" content="([^"]+)"/);
  const imageMatch = html.match(/<meta property="og:image" content="([^"]+)"/);

  const fullName = nameMatch
    ? nameMatch[1].replace("(@" + handle + ")", "").trim().replace(/ on X$/, "").trim()
    : null;
  const bio = descMatch ? descMatch[1] : null;
  if (!fullName && !bio) throw new Error(`X profile "@${handle}" could not be fetched`);

  const bioStr = bio ?? "";
  return {
    handle, fullName, platform: "twitter",
    niche: guessNiche(bioStr, fullName ?? ""),
    lifestyle: guessLifestyle(bioStr, null),
    followers: null, engagementPercent: null,
    avgViews: null, avgLikes: null, avgComments: null,
    email: extractEmailFromBio(bioStr),
    location: null,
    website: `https://twitter.com/${handle}`,
    bio, profilePictureUrl: imageMatch ? imageMatch[1] : null,
    isVerified: null, following: null, postsCount: null,
    recentPosts: [],
  };
}

// ============================================================
// Shared helpers
// ============================================================
async function fetchHtml(url) {
  const resp = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} from ${url}`);
  return resp.text();
}

function parseNumber(s) {
  if (!s) return null;
  const n = parseInt(s.replace(/[^0-9]/g, ""), 10);
  return isNaN(n) ? null : n;
}

function decodeUnicode(s) {
  return s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function extractEmailFromBio(bio) {
  if (!bio) return null;
  const m = bio.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return m ? m[0] : null;
}

function guessNiche(bio, fullName) {
  const text = ((bio || "") + " " + (fullName || "")).toLowerCase();
  if (/\b(comedy|funny|humor|meme|joke|skit|pov|satire)\b/.test(text)) return "Comedy";
  if (/\b(fashion|style|model|ootd|outfit|streetwear)\b/.test(text)) return "Fashion";
  if (/\b(makeup|beauty|skincare|cosmetic|glam)\b/.test(text)) return "Beauty";
  if (/\b(food|recipe|chef|cook|restaurant|eat|kitchen|foodie)\b/.test(text)) return "Food";
  if (/\b(travel|wanderlust|explore|adventure|destination)\b/.test(text)) return "Travel";
  if (/\b(fitness|gym|workout|health|nutrition|yoga|crossfit)\b/.test(text)) return "Fitness";
  if (/\b(tech|developer|coding|software|startup|ai|crypto)\b/.test(text)) return "Tech";
  if (/\b(gaming|gamer|stream|twitch|esport)\b/.test(text)) return "Gaming";
  if (/\b(music|singer|rapper|artist|dj|band|musician)\b/.test(text)) return "Music";
  if (/\b(actor|actress|film|movie|tv|show|entertain)\b/.test(text)) return "Entertainment";
  if (/\b(football|soccer|nfl|nba|mlb|athlete|sport|player|basketball)\b/.test(text)) return "Sports";
  if (/\b(business|entrepreneur|ceo|founder|invest|finance|money)\b/.test(text)) return "Business";
  if (/\b(politics|president|government|senator|congress|official)\b/.test(text)) return "Politics";
  if (/\b(art|design|creative|photography|photo|visual)\b/.test(text)) return "Art";
  return "Lifestyle";
}

function guessLifestyle(bio, followers) {
  const text = (bio || "").toLowerCase();
  if (/\b(luxury|yacht|private|jet|villa|rolls|bentley|royce)\b/.test(text)) return "Luxury";
  if (/\b(sustainable|eco|green|environment|organic)\b/.test(text)) return "Sustainable";
  if (/\b(family|dad|mom|parent|kids|children)\b/.test(text)) return "Family";
  if (/\b(outdoor|nature|hiking|camping|mountain)\b/.test(text)) return "Outdoors";
  if (/\b(minimal|simple|clean|zen)\b/.test(text)) return "Minimalist";
  if (/\b(urban|city|street)\b/.test(text)) return "Urban";
  if (/\b(wellness|mind|soul|meditat)\b/.test(text)) return "Wellness";
  if (followers && followers > 10_000_000) return "Luxury";
  return "Lifestyle";
}
