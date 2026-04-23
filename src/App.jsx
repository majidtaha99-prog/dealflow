import { useState, useEffect, useCallback, useRef, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════
   INFLUENCEENGINE v2.0
   Production-Grade Influencer Management Platform
   
   Features:
   1. Profile Management — Add influencers, pull analytics
   2. Media Kit Generator — With screenshot upload support
   3. Deal Finder — Direct outreach, marketplaces, affiliates
   4. Sales Pipeline — Kanban + List with full deal tracking
   
   Persistent storage across sessions via window.storage
   ═══════════════════════════════════════════════════════════ */

// ─── DESIGN TOKENS ───
const T = {
  bg: "#07080d",
  surface: "rgba(255,255,255,0.025)",
  surfaceHover: "rgba(255,255,255,0.045)",
  surfaceActive: "rgba(255,255,255,0.06)",
  border: "rgba(255,255,255,0.06)",
  borderFocus: "rgba(200,180,255,0.3)",
  text: "#c8cad0",
  textMuted: "#6b7084",
  textDim: "#4a4e63",
  white: "#eeeef2",
  accent: "#a78bfa",
  accentDim: "rgba(167,139,250,0.12)",
  accentBorder: "rgba(167,139,250,0.2)",
  green: "#34d399",
  greenDim: "rgba(52,211,153,0.1)",
  greenBorder: "rgba(52,211,153,0.2)",
  amber: "#fbbf24",
  amberDim: "rgba(251,191,36,0.1)",
  blue: "#60a5fa",
  blueDim: "rgba(96,165,250,0.1)",
  rose: "#fb7185",
  roseDim: "rgba(251,113,133,0.1)",
  cyan: "#22d3ee",
  red: "#f87171",
  redDim: "rgba(248,113,113,0.1)",
  radius: 14,
  radiusSm: 10,
  radiusXs: 8,
  font: "'Outfit', 'General Sans', system-ui, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', monospace",
};

// ─── DATA CONSTANTS ───
const PLATFORMS = ["Instagram", "TikTok", "YouTube", "Twitter/X", "LinkedIn", "Twitch", "Snapchat"];
const NICHES = [
  "Lifestyle", "Fashion", "Beauty", "Fitness", "Tech", "Gaming", "Food & Drink",
  "Travel", "Finance", "Education", "Comedy", "Music", "Health & Wellness", "Parenting",
  "DIY & Crafts", "Sports", "Automotive", "Real Estate", "Pets", "Art & Design",
  "Photography", "Business", "Entertainment", "Sustainability"
];

const STAGES = [
  { id: "prospect", label: "Prospect", color: T.accent, icon: "◎" },
  { id: "outreach", label: "Outreach Sent", color: T.amber, icon: "↗" },
  { id: "response", label: "Response", color: T.blue, icon: "↩" },
  { id: "negotiation", label: "Negotiation", color: T.cyan, icon: "⇄" },
  { id: "contract", label: "Contract", color: "#c084fc", icon: "✎" },
  { id: "active", label: "Active Deal", color: T.green, icon: "●" },
  { id: "completed", label: "Completed", color: "#2dd4bf", icon: "✓" },
  { id: "lost", label: "Lost/Declined", color: T.red, icon: "✕" },
];

const BRAND_DATABASE = [
  { name: "Nike", industry: "Sports & Apparel", budget: "$5K–50K", email: "creators@nike.com", niches: ["Fitness","Fashion","Sports","Lifestyle"], tier: "Enterprise" },
  { name: "Gymshark", industry: "Fitness Apparel", budget: "$1K–15K", email: "influencers@gymshark.com", niches: ["Fitness","Health & Wellness","Lifestyle"], tier: "Growth" },
  { name: "Audible", industry: "Digital Media", budget: "$2K–20K", email: "partnerships@audible.com", niches: ["Education","Lifestyle","Tech","Comedy","Entertainment"], tier: "Enterprise" },
  { name: "HelloFresh", industry: "Food Delivery", budget: "$1K–10K", email: "creators@hellofresh.com", niches: ["Food & Drink","Lifestyle","Health & Wellness","Parenting"], tier: "Growth" },
  { name: "NordVPN", industry: "Cybersecurity", budget: "$2K–25K", email: "sponsors@nordvpn.com", niches: ["Tech","Gaming","Education","Finance"], tier: "Growth" },
  { name: "Sephora", industry: "Beauty Retail", budget: "$1K–20K", email: "influencers@sephora.com", niches: ["Beauty","Fashion","Lifestyle"], tier: "Enterprise" },
  { name: "Adobe", industry: "Creative Software", budget: "$3K–30K", email: "creators@adobe.com", niches: ["Tech","Art & Design","Education","DIY & Crafts","Photography"], tier: "Enterprise" },
  { name: "Skillshare", industry: "EdTech", budget: "$500–5K", email: "partnerships@skillshare.com", niches: ["Education","Art & Design","Tech","DIY & Crafts","Business"], tier: "Mid-Market" },
  { name: "Fashion Nova", industry: "Fast Fashion", budget: "$1K–15K", email: "collab@fashionnova.com", niches: ["Fashion","Beauty","Lifestyle","Entertainment"], tier: "Growth" },
  { name: "ExpressVPN", industry: "Cybersecurity", budget: "$3K–30K", email: "creators@expressvpn.com", niches: ["Tech","Gaming","Education"], tier: "Growth" },
  { name: "Manscaped", industry: "Grooming", budget: "$1K–10K", email: "partnerships@manscaped.com", niches: ["Lifestyle","Comedy","Sports","Gaming"], tier: "Growth" },
  { name: "Squarespace", industry: "Website Builder", budget: "$2K–15K", email: "sponsors@squarespace.com", niches: ["Tech","Education","Finance","Art & Design","Business","Photography"], tier: "Growth" },
  { name: "Fabletics", industry: "Activewear", budget: "$1K–12K", email: "influencers@fabletics.com", niches: ["Fitness","Fashion","Lifestyle","Health & Wellness"], tier: "Growth" },
  { name: "Booking.com", industry: "Travel", budget: "$2K–25K", email: "creators@booking.com", niches: ["Travel","Lifestyle","Food & Drink","Photography"], tier: "Enterprise" },
  { name: "Raycon", industry: "Consumer Audio", budget: "$1K–8K", email: "partnerships@raycon.com", niches: ["Tech","Music","Gaming","Lifestyle","Entertainment"], tier: "Mid-Market" },
  { name: "Coinbase", industry: "Fintech", budget: "$3K–30K", email: "creators@coinbase.com", niches: ["Finance","Tech","Education","Business"], tier: "Enterprise" },
  { name: "BetterHelp", industry: "Telehealth", budget: "$2K–20K", email: "partnerships@betterhelp.com", niches: ["Health & Wellness","Lifestyle","Education","Comedy"], tier: "Growth" },
  { name: "Ridge Wallet", industry: "Accessories", budget: "$1K–8K", email: "influencers@ridgewallet.com", niches: ["Lifestyle","Tech","Fashion"], tier: "Mid-Market" },
  { name: "Canva", industry: "Design Software", budget: "$2K–15K", email: "creators@canva.com", niches: ["Art & Design","Education","Business","Tech"], tier: "Growth" },
  { name: "Athletic Greens", industry: "Supplements", budget: "$2K–20K", email: "partnerships@drinkag1.com", niches: ["Health & Wellness","Fitness","Lifestyle"], tier: "Growth" },
  { name: "Notion", industry: "Productivity", budget: "$1K–10K", email: "creators@notion.so", niches: ["Tech","Education","Business","Lifestyle"], tier: "Growth" },
  { name: "Glossier", industry: "Beauty", budget: "$1K–12K", email: "partners@glossier.com", niches: ["Beauty","Fashion","Lifestyle"], tier: "Growth" },
  { name: "DoorDash", industry: "Food Delivery", budget: "$2K–20K", email: "influencers@doordash.com", niches: ["Food & Drink","Lifestyle","Comedy","Entertainment"], tier: "Enterprise" },
  { name: "Samsung", industry: "Consumer Electronics", budget: "$5K–50K", email: "creators@samsung.com", niches: ["Tech","Photography","Gaming","Lifestyle"], tier: "Enterprise" },
  { name: "Lululemon", industry: "Athleisure", budget: "$2K–25K", email: "ambassadors@lululemon.com", niches: ["Fitness","Fashion","Health & Wellness","Lifestyle"], tier: "Enterprise" },
];

const MARKETPLACES = [
  { name: "AspireIQ", url: "aspire.io", desc: "Brand-creator marketplace with auto-apply campaigns", type: "Marketplace" },
  { name: "Grin", url: "grin.co", desc: "Enterprise influencer CRM with payments & tracking", type: "CRM" },
  { name: "CreatorIQ", url: "creatoriq.com", desc: "AI-powered brand matching for enterprise campaigns", type: "Enterprise" },
  { name: "Upfluence", url: "upfluence.com", desc: "Discovery, outreach, and payment management", type: "All-in-One" },
  { name: "#paid", url: "hashtagpaid.com", desc: "Direct brand briefs with easy application flow", type: "Marketplace" },
  { name: "Collabstr", url: "collabstr.com", desc: "Freelance marketplace with escrow payments — 550K+ creators", type: "Freelance" },
  { name: "Influence.co", url: "influence.co", desc: "Creator community, job board, and brand connections", type: "Community" },
  { name: "Fohr", url: "fohr.co", desc: "Influencer intelligence and brand matchmaking", type: "Intelligence" },
  { name: "Klear", url: "klear.com", desc: "Social intelligence and influencer analytics", type: "Analytics" },
  { name: "Brandbassador", url: "brandbassador.com", desc: "Ambassador program management platform", type: "Ambassador" },
  { name: "Favikon", url: "favikon.com", desc: "AI-powered discovery across 9 platforms including LinkedIn", type: "Discovery" },
  { name: "JoinBrands", url: "joinbrands.com", desc: "AI matching with 250K+ creators, multi-platform", type: "Marketplace" },
  { name: "Popular Pays", url: "popularpays.com", desc: "160K+ vetted creators, cross-platform campaigns", type: "Enterprise" },
  { name: "Mavely", url: "joinmavely.com", desc: "No minimum followers, biweekly payouts, shoppable links", type: "Accessible" },
];

// Platform-native creator marketplaces (FREE to join)
const NATIVE_MARKETPLACES = [
  { name: "Instagram Creator Marketplace", platform: "Instagram", url: "instagram.com", desc: "Meta's official marketplace — brands search & contact you directly", req: "10K+ followers, Professional/Creator account", free: true },
  { name: "TikTok One (Creator Marketplace)", platform: "TikTok", url: "creatormarketplace.tiktok.com", desc: "TikTok's official brand-creator hub with Spark Ads integration", req: "10K+ followers, 100K+ likes in 28 days", free: true },
  { name: "YouTube BrandConnect", platform: "YouTube", url: "youtube.com/brandconnect", desc: "Google's official brand partnership matching for YouTube creators", req: "YouTube Partner Program membership", free: true },
  { name: "TikTok Shop Affiliate", platform: "TikTok", url: "tiktokshop.com", desc: "Promote products from TikTok Shop & earn commission per sale", req: "1K+ followers", free: true },
  { name: "Instagram Subscriptions", platform: "Instagram", url: "instagram.com", desc: "Offer exclusive content to paying subscribers ($0.99–$99.99/mo)", req: "10K+ followers, Professional account", free: true },
  { name: "YouTube Shopping", platform: "YouTube", url: "youtube.com", desc: "Tag products in videos, earn commission via affiliate shopping", req: "YouTube Partner Program", free: true },
];

// Additional revenue streams beyond traditional deals
const REVENUE_STREAMS = [
  { name: "UGC (User-Generated Content)", desc: "Create branded content for companies to use in their own ads — no need for large following", rate: "$150–$500/video", trend: "Hot", category: "Content" },
  { name: "Digital Products", desc: "Sell presets, templates, guides, courses, or e-books to your audience", rate: "$10–$500/product", trend: "Growing", category: "Products" },
  { name: "Paid Community (Discord/Substack)", desc: "Build a VIP community with exclusive content, Q&As, and access", rate: "$5–$50/mo per member", trend: "Hot", category: "Community" },
  { name: "Whitelisted Ads / Spark Ads", desc: "Brands pay to run YOUR content as paid ads from your account — passive income", rate: "$200–$2K/month", trend: "Hot", category: "Ads" },
  { name: "Merchandise / Print-on-Demand", desc: "Launch branded merch through Printful, Spring, or Fourthwall with zero inventory", rate: "$5–$30 profit/item", trend: "Stable", category: "Products" },
  { name: "Speaking & Events", desc: "Get paid for live appearances, panels, workshops, and brand events", rate: "$500–$10K/event", trend: "Growing", category: "Events" },
  { name: "Licensing / Content Syndication", desc: "License viral content to media outlets, brands, or stock platforms", rate: "$100–$5K/license", trend: "Growing", category: "Content" },
  { name: "Consulting / Coaching", desc: "Offer 1-on-1 coaching or consulting in your niche expertise", rate: "$100–$500/hour", trend: "Stable", category: "Services" },
  { name: "Newsletter Sponsorships", desc: "Build an email list and sell ad placements to brands in your niche", rate: "$25–$100 per 1K subscribers", trend: "Hot", category: "Media" },
  { name: "Podcast Sponsorships", desc: "Launch or grow a podcast and sell ad reads to sponsors", rate: "$18–$50 per 1K downloads", trend: "Growing", category: "Media" },
];

const AFFILIATES = [
  { name: "Amazon Associates", commission: "1–10%", desc: "World's largest affiliate program", category: "General" },
  { name: "ShareASale", commission: "Varies", desc: "5,000+ merchant programs across niches", category: "Network" },
  { name: "Impact.com", commission: "Varies", desc: "Premium brand partnership platform", category: "Enterprise" },
  { name: "LTK (RewardStyle)", commission: "10–25%", desc: "Fashion & lifestyle shopping platform", category: "Fashion" },
  { name: "Rakuten", commission: "Varies", desc: "Major retail brands with reliable payouts", category: "Retail" },
  { name: "CJ Affiliate", commission: "Varies", desc: "Enterprise brand affiliate network", category: "Enterprise" },
  { name: "PartnerStack", commission: "15–30%", desc: "SaaS & B2B affiliate programs", category: "SaaS" },
  { name: "Awin", commission: "Varies", desc: "Global affiliate network with 21K+ brands", category: "Network" },
  { name: "Shopify Collabs", commission: "5–30%", desc: "Connect directly with Shopify store brands", category: "E-commerce" },
  { name: "Skimlinks", commission: "Varies", desc: "Auto-converts product links to affiliate links", category: "Automation" },
];

// ─── UTILITY FUNCTIONS ───
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function calcRate(followers, engagement) {
  if (!followers) return 0;
  const base = followers < 5000 ? 50 : followers < 10000 ? 150 : followers < 25000 ? 350
    : followers < 50000 ? 700 : followers < 100000 ? 1500 : followers < 250000 ? 3500
    : followers < 500000 ? 6000 : followers < 1000000 ? 12000 : 25000;
  const engMult = engagement > 6 ? 1.6 : engagement > 4 ? 1.3 : engagement > 2.5 ? 1.1 : engagement > 1 ? 0.9 : 0.65;
  return Math.round(base * engMult);
}

function tierLabel(followers) {
  if (followers < 1000) return "Nano";
  if (followers < 10000) return "Nano";
  if (followers < 50000) return "Micro";
  if (followers < 100000) return "Mid-Tier";
  if (followers < 500000) return "Macro";
  if (followers < 1000000) return "Mega";
  return "Celebrity";
}

function fmtNum(n) {
  if (!n || isNaN(n)) return "—";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString();
}

function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtMoney(n) { return "$" + (n || 0).toLocaleString(); }

// ─── STORAGE LAYER ───
const STORE_KEY = "influenceengine-data";

// API endpoint: always route through our /api/claude proxy so the
// ANTHROPIC_API_KEY stays server-side. Requires either `vercel dev`
// locally or a Vercel deployment with the env var set.
const CLAUDE_API_URL = "/api/claude";

async function loadData() {
  try {
    const result = await window.storage.get(STORE_KEY);
    return result ? JSON.parse(result.value) : null;
  } catch { return null; }
}

async function saveData(data) {
  try {
    await window.storage.set(STORE_KEY, JSON.stringify(data));
  } catch (e) { console.error("Storage save failed:", e); }
}

// ─── MAIN APP ───
export default function DealFlow() {
  const [tab, setTab] = useState("profiles");
  const [influencers, setInfluencers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [showMediaKitPreview, setShowMediaKitPreview] = useState(false);

  // Load persisted data
  useEffect(() => {
    (async () => {
      const data = await loadData();
      if (data) {
        if (data.influencers) setInfluencers(data.influencers);
        if (data.deals) setDeals(data.deals);
        if (data.selectedId) setSelectedId(data.selectedId);
      }
      setLoaded(true);
    })();
  }, []);

  // Auto-save
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      saveData({ influencers, deals, selectedId });
    }, 500);
    return () => clearTimeout(timer);
  }, [influencers, deals, selectedId, loaded]);

  const notify = useCallback((msg, type = "success") => {
    setToast({ msg, type, id: uid() });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const selected = useMemo(() => influencers.find(i => i.id === selectedId), [influencers, selectedId]);

  const addInfluencer = useCallback((data) => {
    const inf = { id: uid(), ...data, rate: calcRate(data.followers, data.engagement), createdAt: new Date().toISOString(), screenshots: [] };
    setInfluencers(p => [...p, inf]);
    setSelectedId(inf.id);
    notify(`@${data.handle} added`);
    return inf;
  }, [notify]);

  const updateInfluencer = useCallback((id, upd) => {
    setInfluencers(p => p.map(i => i.id === id ? { ...i, ...upd, rate: calcRate(upd.followers ?? i.followers, upd.engagement ?? i.engagement) } : i));
  }, []);

  const removeInfluencer = useCallback((id) => {
    setInfluencers(p => p.filter(i => i.id !== id));
    setDeals(p => p.filter(d => d.influencerId !== id));
    if (selectedId === id) setSelectedId(null);
    notify("Profile removed", "neutral");
  }, [selectedId, notify]);

  const addDeal = useCallback((deal) => {
    setDeals(p => [...p, { id: uid(), ...deal, createdAt: new Date().toISOString(), history: [{ stage: deal.stage, date: new Date().toISOString() }] }]);
    notify(`Deal: ${deal.brandName}`);
  }, [notify]);

  const updateDeal = useCallback((id, upd) => {
    setDeals(p => p.map(d => {
      if (d.id !== id) return d;
      const next = { ...d, ...upd };
      if (upd.stage && upd.stage !== d.stage) next.history = [...(d.history || []), { stage: upd.stage, date: new Date().toISOString() }];
      return next;
    }));
  }, []);

  const removeDeal = useCallback((id) => {
    setDeals(p => p.filter(d => d.id !== id));
    notify("Deal removed", "neutral");
  }, [notify]);

  const NAV = [
    { id: "profiles", label: "Profiles", shortLabel: "Profiles" },
    { id: "mediakit", label: "Media Kit", shortLabel: "Kit" },
    { id: "deals", label: "Deal Finder", shortLabel: "Deals" },
    { id: "outreach", label: "Outreach", shortLabel: "Outreach" },
    { id: "queue", label: "📧 Queue", shortLabel: "Queue" },
    { id: "pipeline", label: "Pipeline", shortLabel: "Pipeline" },
    { id: "campaign", label: "Campaign", shortLabel: "Campaign" },
  ];

  if (!loaded) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: T.bg, fontFamily: T.font }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 32, marginBottom: 12, animation: "spin 2s linear infinite" }}>✦</div>
        <div style={{ color: T.textMuted, fontSize: 14 }}>Loading DealFlow...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", fontFamily: T.font, background: T.bg, color: T.text, position: "relative" }}>
      {/* Ambient background */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-30%", right: "-15%", width: 700, height: 700, background: "radial-gradient(circle, rgba(167,139,250,0.04) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "-20%", left: "-10%", width: 600, height: 600, background: "radial-gradient(circle, rgba(52,211,153,0.03) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", top: "40%", left: "50%", width: 400, height: 400, background: "radial-gradient(circle, rgba(96,165,250,0.02) 0%, transparent 70%)", borderRadius: "50%", transform: "translate(-50%,-50%)" }} />
      </div>

      {/* Toast */}
      {toast && (
        <div key={toast.id} style={{
          position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 9999,
          padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 600,
          background: toast.type === "success" ? "rgba(52,211,153,0.12)" : toast.type === "error" ? "rgba(248,113,113,0.12)" : "rgba(255,255,255,0.06)",
          color: toast.type === "success" ? T.green : toast.type === "error" ? T.red : T.text,
          border: `1px solid ${toast.type === "success" ? T.greenBorder : toast.type === "error" ? "rgba(248,113,113,0.2)" : T.border}`,
          backdropFilter: "blur(24px)", animation: "toastIn 0.35s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
        }}>{toast.msg}</div>
      )}

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1440, margin: "0 auto", padding: "0 20px" }}>
        {/* Header */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0 14px", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center",
              background: `linear-gradient(135deg, #6366f1, #a855f7, #ec4899)`, boxShadow: `0 4px 24px rgba(99,102,241,0.3)`,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/></svg>
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: T.white, letterSpacing: "-0.03em" }}>
                <span style={{ background: "linear-gradient(135deg, #a78bfa, #ec4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Deal</span>Flow
              </h1>
              <p style={{ margin: 0, fontSize: 10, color: T.textDim, letterSpacing: "0.08em", textTransform: "uppercase" }}>Influencer Talent Management</p>
            </div>
          </div>
          {selected && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8, padding: "5px 14px 5px 8px",
              borderRadius: 20, background: T.accentDim, border: `1px solid ${T.accentBorder}`,
            }}>
              <Avatar name={selected.name || selected.handle} src={selected.profilePic} size={22} />
              <span style={{ fontSize: 12, fontWeight: 600, color: T.accent }}>@{selected.handle}</span>
            </div>
          )}
        </header>

        {/* Navigation */}
        <nav style={{
          display: "flex", gap: 3, padding: 3, borderRadius: T.radius,
          background: T.surface, border: `1px solid ${T.border}`, marginBottom: 20,
        }}>
          {NAV.map((n, i) => (
            <button key={n.id} onClick={() => { setTab(n.id); setShowMediaKitPreview(false); }} style={{
              flex: 1, padding: "11px 8px", border: "none", borderRadius: T.radiusSm, cursor: "pointer",
              fontSize: 13, fontWeight: 700, letterSpacing: "-0.01em", transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
              background: tab === n.id ? T.accentDim : "transparent",
              color: tab === n.id ? T.accent : T.textMuted,
              position: "relative",
            }}>
              <span>{n.label}</span>
              {tab === n.id && <div style={{ position: "absolute", bottom: 0, left: "20%", right: "20%", height: 2, background: T.accent, borderRadius: 1, opacity: 0.6 }} />}
            </button>
          ))}
        </nav>

        {/* Tab Content */}
        <div style={{ paddingBottom: 40 }}>
          {tab === "profiles" && <ProfilesTab influencers={influencers} selectedId={selectedId} onSelect={setSelectedId} onAdd={addInfluencer} onUpdate={updateInfluencer} onRemove={removeInfluencer} notify={notify} />}
          {tab === "mediakit" && <MediaKitTab influencer={selected} onUpdate={updateInfluencer} preview={showMediaKitPreview} setPreview={setShowMediaKitPreview} notify={notify} />}
          {tab === "deals" && <DealsTab influencer={selected} deals={deals} onAddDeal={addDeal} notify={notify} />}
          {tab === "outreach" && <OutreachTab influencer={selected} deals={deals} onAddDeal={addDeal} onUpdateDeal={updateDeal} notify={notify} />}
          {tab === "queue" && <OutreachQueueTab influencer={selected} deals={deals} onAddDeal={addDeal} notify={notify} />}
          {tab === "pipeline" && <PipelineTab influencers={influencers} deals={deals} onUpdateDeal={updateDeal} onRemoveDeal={removeDeal} notify={notify} />}
          {tab === "campaign" && <CampaignTab influencers={influencers} deals={deals} onUpdateDeal={updateDeal} selectedId={selectedId} onSelect={setSelectedId} notify={notify} />}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; }
        html { -webkit-font-smoothing: antialiased; }
        input, select, textarea, button { font-family: ${T.font}; }
        ::selection { background: ${T.accentDim}; color: ${T.accent}; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(-16px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes pulseGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(167,139,250,0.15); } 50% { box-shadow: 0 0 16px 4px rgba(167,139,250,0.08); } }
      `}</style>
    </div>
  );
}

// ─── SHARED COMPONENTS ───
function Avatar({ name, size = 40, gradient, src }) {
  const [imgFailed, setImgFailed] = useState(false);
  const colors = [
    ["#a78bfa","#818cf8"], ["#f472b6","#a78bfa"], ["#34d399","#22d3ee"],
    ["#fbbf24","#f97316"], ["#60a5fa","#a78bfa"], ["#fb7185","#fbbf24"],
  ];
  const idx = (name || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  const [c1, c2] = gradient || colors[idx];

  // If a real profile picture URL is provided and loads, show it.
  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name || "profile"}
        onError={() => setImgFailed(true)}
        referrerPolicy="no-referrer"
        loading="lazy"
        style={{
          width: size, height: size, borderRadius: size * 0.3, flexShrink: 0,
          objectFit: "cover", background: `linear-gradient(135deg, ${c1}, ${c2})`,
          border: `1px solid ${T.border}`,
        }}
      />
    );
  }

  // Fallback: gradient with first letter (works forever, offline, etc.)
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.3, flexShrink: 0,
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.42, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em",
    }}>
      {(name || "?")[0]?.toUpperCase()}
    </div>
  );
}

function Card({ children, style, hover, onClick, animate }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => hover && setHovered(true)}
      onMouseLeave={() => hover && setHovered(false)}
      style={{
        background: hovered ? T.surfaceHover : T.surface,
        border: `1px solid ${T.border}`, borderRadius: T.radius, padding: 20,
        transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
        ...(onClick ? { cursor: "pointer" } : {}),
        ...(hovered ? { borderColor: T.accentBorder, transform: "translateY(-1px)", boxShadow: `0 8px 32px rgba(0,0,0,0.2)` } : {}),
        ...(animate ? { animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" } : {}),
        ...style,
      }}>
      {children}
    </div>
  );
}

function Input({ label, value, onChange, type = "text", placeholder, multiline, style: s, ...props }) {
  const shared = {
    width: "100%", padding: "9px 13px", borderRadius: T.radiusXs,
    background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`,
    color: T.white, fontSize: 13, outline: "none", transition: "border 0.2s, background 0.2s",
    ...s,
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      {multiline ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ ...shared, minHeight: 72, resize: "vertical" }}
          onFocus={e => { e.target.style.borderColor = T.borderFocus; e.target.style.background = "rgba(255,255,255,0.06)"; }}
          onBlur={e => { e.target.style.borderColor = T.border; e.target.style.background = "rgba(255,255,255,0.04)"; }}
          {...props} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={shared}
          onFocus={e => { e.target.style.borderColor = T.borderFocus; e.target.style.background = "rgba(255,255,255,0.06)"; }}
          onBlur={e => { e.target.style.borderColor = T.border; e.target.style.background = "rgba(255,255,255,0.04)"; }}
          {...props} />
      )}
    </div>
  );
}

function Select({ label, value, onChange, options, style: s }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)} style={{
        width: "100%", padding: "9px 13px", borderRadius: T.radiusXs,
        background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`,
        color: T.white, fontSize: 13, outline: "none", appearance: "auto", ...s,
      }}>
        {options.map(o => typeof o === "string" ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", size = "md", disabled, style: s, title }) {
  const [hovered, setHovered] = useState(false);
  const pad = size === "xs" ? "4px 10px" : size === "sm" ? "7px 14px" : "10px 20px";
  const fs = size === "xs" ? 11 : size === "sm" ? 12 : 13;
  const vars = {
    primary: { bg: `linear-gradient(135deg, ${T.accent}, #818cf8)`, color: "#fff", shadow: `0 4px 16px ${T.accentDim}` },
    secondary: { bg: T.surface, color: T.text, border: `1px solid ${T.border}` },
    success: { bg: `linear-gradient(135deg, ${T.green}, #10b981)`, color: "#fff", shadow: `0 4px 16px ${T.greenDim}` },
    danger: { bg: T.redDim, color: T.red, border: `1px solid rgba(248,113,113,0.15)` },
    ghost: { bg: "transparent", color: T.textMuted },
    outline: { bg: "transparent", color: T.accent, border: `1px solid ${T.accentBorder}` },
  };
  const v = vars[variant];
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        padding: pad, borderRadius: T.radiusXs, border: v.border || "none",
        background: v.bg, color: v.color, fontSize: fs, fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer", display: "inline-flex", alignItems: "center", gap: 6,
        transition: "all 0.2s", opacity: disabled ? 0.4 : hovered ? 0.88 : 1,
        boxShadow: hovered && v.shadow ? v.shadow : "none",
        transform: hovered && !disabled ? "translateY(-1px)" : "none",
        letterSpacing: "-0.01em", ...s,
      }}>{children}</button>
  );
}

function Badge({ children, color = T.accent, style: s }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", padding: "2px 9px", borderRadius: 6,
      fontSize: 11, fontWeight: 700, background: `${color}14`, color, border: `1px solid ${color}22`,
      letterSpacing: "0.01em", ...s,
    }}>{children}</span>
  );
}

function Stat({ label, value, sub, color = T.white }) {
  return (
    <div style={{ textAlign: "center", minWidth: 70 }}>
      <div style={{ fontSize: 20, fontWeight: 800, color, fontFamily: T.mono, letterSpacing: "-0.03em" }}>{value}</div>
      <div style={{ fontSize: 10, fontWeight: 600, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 10, color: T.textMuted, marginTop: 1 }}>{sub}</div>}
    </div>
  );
}

function EmptyState({ icon, title, subtitle, action }) {
  return (
    <Card animate style={{ textAlign: "center", padding: "60px 30px" }}>
      <div style={{ fontSize: 44, marginBottom: 14 }}>{icon}</div>
      <h3 style={{ color: T.white, fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{title}</h3>
      <p style={{ color: T.textMuted, fontSize: 13, lineHeight: 1.5, maxWidth: 360, margin: "0 auto" }}>{subtitle}</p>
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </Card>
  );
}

function SectionHeader({ title, subtitle, right }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: T.white, letterSpacing: "-0.03em" }}>{title}</h2>
        {subtitle && <p style={{ margin: "3px 0 0", fontSize: 12, color: T.textDim }}>{subtitle}</p>}
      </div>
      {right && <div style={{ display: "flex", gap: 8, alignItems: "center" }}>{right}</div>}
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 20,
      animation: "fadeUp 0.2s ease",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        maxWidth: 540, width: "100%", maxHeight: "85vh", overflowY: "auto",
        background: "#0f1019", border: `1px solid ${T.border}`, borderRadius: T.radius,
        padding: 24, boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
      }}>
        {children}
      </div>
    </div>
  );
}

// ─── PROFILES TAB ───
function ProfilesTab({ influencers, selectedId, onSelect, onAdd, onUpdate, onRemove, notify }) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [quickHandle, setQuickHandle] = useState("");
  const [quickPlatform, setQuickPlatform] = useState("Instagram");
  const [fetching, setFetching] = useState(false);
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const jsonFileRef = useRef(null);
  const blank = { handle: "", name: "", followers: "", engagement: "", avgViews: "", avgLikes: "", avgComments: "", email: "", bio: "", location: "", topPlatform: "Instagram", niche: "Lifestyle", website: "" };
  const [form, setForm] = useState(blank);

  // Import from Replit scraper JSON — paste or drag a .json file.
  // This is the reliable path when Vercel's IP gets rate-limited by Instagram.
  // Expected shape matches /mnt/project/scrape.js output (also what the Replit
  // Social Data Scraper exports).
  const importFromJson = (rawText) => {
    let data;
    try {
      data = typeof rawText === "string" ? JSON.parse(rawText) : rawText;
    } catch (e) {
      notify("Invalid JSON — check for typos or missing braces", "error");
      return;
    }

    // Accept either a single object or an array (Apify returns arrays)
    if (Array.isArray(data)) data = data[0];
    if (!data || typeof data !== "object") {
      notify("JSON is empty or not an object", "error");
      return;
    }

    const h = String(data.handle || data.username || "").replace(/^@/, "").trim();
    if (!h) {
      notify("JSON is missing 'handle' or 'username' field", "error");
      return;
    }

    // Map Replit scraper JSON shape (our scrape.js + Apify share this shape)
    const platformMap = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", twitter: "Twitter/X", x: "Twitter/X" };
    const topPlatform = platformMap[String(data.platform || "").toLowerCase()] || "Instagram";

    const followers = parseInt(data.followers ?? data.followersCount) || 0;
    const engagement = parseFloat(data.engagementPercent ?? data.engagement) || 0;
    const avgLikes = parseInt(data.avgLikes) || 0;
    const avgComments = parseInt(data.avgComments) || 0;
    const avgViews = parseInt(data.avgViews) || 0;

    const inf = {
      handle: h,
      name: data.fullName || data.full_name || data.name || h,
      followers,
      engagement,
      avgViews,
      avgLikes,
      avgComments,
      email: data.email || data.businessEmail || "",
      bio: data.bio || data.biography || "",
      location: data.location || "",
      topPlatform,
      niche: data.niche || "Lifestyle",
      website: data.website || data.externalUrl || "",
      profilePic: data.profilePictureUrl || data.profile_pic_url_hd || data.profilePicUrlHD || data.profilePicUrl || "",
      verified: !!(data.isVerified ?? data.verified),
      following: parseInt(data.following ?? data.followsCount) || 0,
      postsCount: parseInt(data.postsCount) || 0,
      recentPosts: Array.isArray(data.recentPosts) ? data.recentPosts : [],
    };

    onAdd(inf);
    setJsonText("");
    setShowJsonImport(false);
    setQuickHandle("");
    const postCount = inf.recentPosts.length;
    notify(`✓ @${h} imported — ${fmtNum(followers)} followers${postCount ? `, ${postCount} recent posts` : ""}`);
  };

  const handleJsonFile = (e) => {
    const file = (e.target.files || e.dataTransfer?.files || [])[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => importFromJson(ev.target.result);
    reader.onerror = () => notify("Couldn't read the JSON file", "error");
    reader.readAsText(file);
    if (e.target) e.target.value = "";
  };

  // Auto-Fetch: POST /api/scrape (Replit-style Instagram web_profile_info).
  // Surfaces real errors so you can see what's failing instead of silently
  // falling back. Times out after 20s so the UI never hangs.
  const autoFetch = async () => {
    const h = quickHandle.replace("@", "").trim();
    if (!h) return notify("Enter a handle", "error");
    setFetching(true);

    const platformKey = quickPlatform === "Instagram" ? "instagram"
      : quickPlatform === "TikTok" ? "tiktok"
      : quickPlatform === "YouTube" ? "youtube"
      : quickPlatform === "Twitter/X" ? "twitter"
      : "instagram";

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: h, platform: platformKey }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      // Check if the route even exists (404 = not deployed / running npm run dev)
      if (res.status === 404) {
        setFetching(false);
        notify("⚠️ /api/scrape not found — are you running `vercel dev` locally, or is the deploy live?", "error");
        console.error("[AutoFetch] /api/scrape returned 404. Run `vercel dev` locally or check Vercel deployment.");
        return;
      }

      // Read response — could be JSON (success or error) or HTML (route misconfigured)
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setFetching(false);
        const preview = (await res.text()).slice(0, 120);
        notify(`⚠️ /api/scrape returned non-JSON (HTTP ${res.status}). Check Vercel function logs.`, "error");
        console.error("[AutoFetch] Non-JSON response:", preview);
        return;
      }

      const d = await res.json();

      // Error responses still come back as JSON with {error: "..."}
      if (!res.ok) {
        setFetching(false);
        const msg = d.error || `HTTP ${res.status}`;
        // 404 from scraper = profile doesn't exist or is private
        if (res.status === 404) {
          notify(`@${h} — ${msg}. Adding as blank profile.`, "error");
          onAdd({ handle: h, name: h, followers: 0, engagement: 0, avgViews: 0, avgLikes: 0, avgComments: 0, email: "", bio: "", location: "", topPlatform: quickPlatform, niche: "Lifestyle", website: "" });
          setQuickHandle("");
        } else {
          notify(`Scrape failed: ${msg}`, "error");
          console.error("[AutoFetch] Server error:", d);
        }
        return;
      }

      // Success — map scraper output to influencer shape
      if (d && (d.followers || d.fullName)) {
        const followers = parseInt(d.followers) || 0;
        const engagement = parseFloat(d.engagementPercent) || (
          followers > 1000000 ? 1.8
          : followers > 500000 ? 2.5
          : followers > 100000 ? 3.2
          : followers > 10000 ? 4.5
          : 6.0
        );
        const avgLikes = parseInt(d.avgLikes) || Math.round(followers * (engagement / 100));
        const avgComments = parseInt(d.avgComments) || Math.round(avgLikes * 0.04);
        const avgViews = parseInt(d.avgViews) || Math.round(followers * 0.3);

        onAdd({
          handle: d.handle || h,
          name: d.fullName || h,
          followers,
          engagement: parseFloat(engagement.toFixed(2)),
          avgViews,
          avgLikes,
          avgComments,
          email: d.email || "",
          bio: d.bio || `${d.fullName || h} is a ${(d.niche || "lifestyle").toLowerCase()} creator on ${quickPlatform} with ${fmtNum(followers)} engaged followers.`,
          location: d.location || "",
          topPlatform: quickPlatform,
          niche: d.niche || "Lifestyle",
          website: d.website || "",
          profilePic: d.profilePictureUrl || "",
          verified: !!d.isVerified,
          recentPosts: d.recentPosts || [],
        });
        setQuickHandle("");
        setFetching(false);
        notify(followers > 0 ? `✓ @${h} — ${fmtNum(followers)} followers, ${engagement.toFixed(1)}% engagement` : `@${h} added (no follower data)`);
        return;
      }

      // Response was OK but had no useful data
      setFetching(false);
      notify(`Got response but no data for @${h} — adding blank profile`, "neutral");
      onAdd({ handle: h, name: h, followers: 0, engagement: 0, avgViews: 0, avgLikes: 0, avgComments: 0, email: "", bio: "", location: "", topPlatform: quickPlatform, niche: "Lifestyle", website: "" });
      setQuickHandle("");
    } catch (err) {
      clearTimeout(timeout);
      setFetching(false);
      if (err.name === "AbortError") {
        notify("Auto-fetch timed out (20s). Instagram may be rate-limiting. Try again in 5min.", "error");
      } else {
        notify(`Network error: ${err.message}`, "error");
      }
      console.error("[AutoFetch] Exception:", err);
    }
  };

  const submit = () => {
    if (!form.handle.trim()) return notify("Handle is required", "error");
    const data = { ...form, handle: form.handle.replace(/^@/, "").trim(), followers: parseInt(form.followers) || 0, engagement: parseFloat(form.engagement) || 0, avgViews: parseInt(form.avgViews) || 0, avgLikes: parseInt(form.avgLikes) || 0, avgComments: parseInt(form.avgComments) || 0 };
    if (editId) { onUpdate(editId, data); notify("Profile updated"); } else { onAdd(data); }
    setForm(blank); setShowForm(false); setEditId(null);
  };

  const startEdit = (inf) => {
    setForm({ ...inf, followers: String(inf.followers), engagement: String(inf.engagement), avgViews: String(inf.avgViews || ""), avgLikes: String(inf.avgLikes || ""), avgComments: String(inf.avgComments || "") });
    setEditId(inf.id); setShowForm(true);
  };

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Influencer Profiles" subtitle={`${influencers.length} creator${influencers.length !== 1 ? "s" : ""} managed`} />

      {/* Quick Add — Two reliable paths */}
      <Card animate style={{ marginBottom: 16, border: `1px solid ${T.accentBorder}`, padding: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, margin: "0 0 4px" }}>⚡ Quick Add Creator</h3>
        <p style={{ fontSize: 12, color: T.textMuted, margin: "0 0 14px" }}>
          <strong style={{ color: T.green }}>Fastest & free:</strong> paste JSON from the Replit scraper below. Or try Auto-Fetch (works when Instagram doesn't rate-limit our server).
        </p>

        {/* Primary row: Auto-Fetch */}
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div style={{ flex: 2, minWidth: 180 }}>
            <Input label="@ Handle" value={quickHandle} onChange={setQuickHandle} placeholder="radibarakat" />
          </div>
          <div style={{ flex: 1, minWidth: 130 }}>
            <Select label="Platform" value={quickPlatform} onChange={setQuickPlatform} options={PLATFORMS} />
          </div>
          <Btn onClick={autoFetch} disabled={fetching} variant="success" style={{ height: 40 }}>
            {fetching ? <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◐</span> Fetching...</span> : "⚡ Auto-Fetch"}
          </Btn>
        </div>

        {/* Secondary row: Import JSON + manual toggle */}
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <Btn variant={showJsonImport ? "primary" : "secondary"} size="sm" onClick={() => { setShowJsonImport(!showJsonImport); setShowForm(false); }}>
            📋 {showJsonImport ? "Hide JSON Import" : "Paste Replit JSON"}
          </Btn>
          <input ref={jsonFileRef} type="file" accept=".json,application/json" onChange={handleJsonFile} style={{ display: "none" }} />
          <Btn variant="secondary" size="sm" onClick={() => jsonFileRef.current?.click()}>
            ↑ Upload .json File
          </Btn>
          <Btn variant="ghost" size="sm" onClick={() => { setShowForm(!showForm); setShowJsonImport(false); setEditId(null); setForm(blank); }}>
            Or add manually ↓
          </Btn>
        </div>

        {/* JSON paste area (expandable) */}
        {showJsonImport && (
          <div style={{ marginTop: 14, padding: 12, background: "rgba(255,255,255,0.02)", borderRadius: T.radiusXs, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 8, lineHeight: 1.5 }}>
              Paste the full JSON output from your Replit Social Data Scraper (the <code style={{ color: T.accent, fontFamily: T.mono, background: T.accentDim, padding: "1px 5px", borderRadius: 3 }}>radibarakat-data.json</code> style file). Includes profile pic, last 6 posts, bio, and engagement — everything for a full media kit.
            </div>
            <textarea
              value={jsonText}
              onChange={e => setJsonText(e.target.value)}
              placeholder='{"handle":"radibarakat","fullName":"Radi","followers":100483,"engagementPercent":5.73,...}'
              style={{
                width: "100%", minHeight: 140, padding: "10px 12px",
                borderRadius: T.radiusXs, background: "rgba(0,0,0,0.3)",
                border: `1px solid ${T.border}`, color: T.white,
                fontSize: 11, fontFamily: T.mono, resize: "vertical", outline: "none",
              }}
            />
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <Btn variant="success" size="sm" onClick={() => importFromJson(jsonText)} disabled={!jsonText.trim()}>
                ✓ Import Creator
              </Btn>
              <Btn variant="ghost" size="sm" onClick={() => setJsonText("")}>Clear</Btn>
            </div>
          </div>
        )}
      </Card>

      {/* Manual Form (collapsed by default) */}
      {showForm && (
        <Card animate style={{ marginBottom: 18, border: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white }}>{editId ? "Edit" : "Manual Add"} Profile</h3>
            <Btn variant="ghost" size="xs" onClick={() => { setShowForm(false); setEditId(null); }}>✕</Btn>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
            <Input label="@ Handle" value={form.handle} onChange={v => setForm(f => ({...f, handle: v}))} placeholder="radibarakat" />
            <Input label="Full Name" value={form.name} onChange={v => setForm(f => ({...f, name: v}))} placeholder="Radi Barakat" />
            <Select label="Platform" value={form.topPlatform} onChange={v => setForm(f => ({...f, topPlatform: v}))} options={PLATFORMS} />
            <Select label="Niche" value={form.niche} onChange={v => setForm(f => ({...f, niche: v}))} options={NICHES} />
            <Input label="Followers" type="number" value={form.followers} onChange={v => setForm(f => ({...f, followers: v}))} placeholder="150000" />
            <Input label="Engagement %" type="number" value={form.engagement} onChange={v => setForm(f => ({...f, engagement: v}))} placeholder="4.5" step="0.1" />
            <Input label="Avg Views" type="number" value={form.avgViews} onChange={v => setForm(f => ({...f, avgViews: v}))} placeholder="50000" />
            <Input label="Avg Likes" type="number" value={form.avgLikes} onChange={v => setForm(f => ({...f, avgLikes: v}))} placeholder="5000" />
            <Input label="Avg Comments" type="number" value={form.avgComments} onChange={v => setForm(f => ({...f, avgComments: v}))} placeholder="200" />
            <Input label="Email" value={form.email} onChange={v => setForm(f => ({...f, email: v}))} placeholder="radi@email.com" />
            <Input label="Location" value={form.location} onChange={v => setForm(f => ({...f, location: v}))} placeholder="Los Angeles, CA" />
            <Input label="Website" value={form.website} onChange={v => setForm(f => ({...f, website: v}))} placeholder="https://..." />
          </div>
          <div style={{ marginTop: 12 }}>
            <Input label="Bio" value={form.bio} onChange={v => setForm(f => ({...f, bio: v}))} placeholder="Content creator passionate about..." multiline />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <Btn variant="success" onClick={submit}>✓ {editId ? "Save Changes" : "Add Profile"}</Btn>
            <Btn variant="secondary" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</Btn>
          </div>
        </Card>
      )}

      {influencers.length === 0 ? (
        <EmptyState icon="👤" title="No creators yet" subtitle="Add an influencer's social handle to build their profile, generate media kits, and start finding deals."
          action={<Btn onClick={() => setShowForm(true)}>＋ Add Your First Creator</Btn>} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {influencers.map((inf, i) => (
            <Card key={inf.id} hover onClick={() => onSelect(inf.id)} animate
              style={{
                animationDelay: `${i * 0.05}s`,
                border: selectedId === inf.id ? `1px solid ${T.accentBorder}` : undefined,
                background: selectedId === inf.id ? T.accentDim : undefined,
              }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center", minWidth: 0 }}>
                  <Avatar name={inf.name || inf.handle} src={inf.profilePic} size={48} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: T.white }}>{inf.name || inf.handle}</h3>
                      <Badge color={T.accent}>{tierLabel(inf.followers)}</Badge>
                    </div>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: T.accent, fontWeight: 500 }}>@{inf.handle}</p>
                    {inf.location && <p style={{ margin: "1px 0 0", fontSize: 11, color: T.textDim }}>{inf.location}</p>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                  <Stat label="Followers" value={fmtNum(inf.followers)} color={T.white} />
                  <Stat label="Engage" value={`${inf.engagement}%`} color={inf.engagement > 3 ? T.green : T.amber} />
                  {inf.avgViews > 0 && <Stat label="Avg Views" value={fmtNum(inf.avgViews)} color={T.blue} />}
                  <Stat label="Rate" value={fmtMoney(inf.rate)} color={T.green} />
                  <div style={{ display: "flex", gap: 4 }}>
                    <Btn variant="ghost" size="xs" title="Edit" onClick={e => { e.stopPropagation(); startEdit(inf); }}>✎</Btn>
                    <Btn variant="ghost" size="xs" title="Remove" onClick={e => { e.stopPropagation(); onRemove(inf.id); }}>✕</Btn>
                  </div>
                </div>
              </div>
              {inf.bio && <p style={{ margin: "10px 0 0", fontSize: 12, color: T.textMuted, lineHeight: 1.5 }}>{inf.bio}</p>}
              <div style={{ display: "flex", gap: 5, marginTop: 10, flexWrap: "wrap" }}>
                <Badge color={T.blue}>{inf.topPlatform}</Badge>
                <Badge color={T.amber}>{inf.niche}</Badge>
                {inf.email && <Badge color={T.textMuted}>✉ {inf.email}</Badge>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MEDIA KIT TAB ───
function MediaKitTab({ influencer, onUpdate, preview, setPreview, notify }) {
  const [screenshots, setScreenshots] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResults, setAiResults] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (influencer?.screenshots) setScreenshots(influencer.screenshots);
    else setScreenshots([]);
    setAiResults(influencer?.aiAnalysis || null);
  }, [influencer?.id]);

  const handleUpload = (e) => {
    const files = Array.from(e.target.files || e.dataTransfer?.files || []);
    if (!files.length) return;
    setUploading(true);
    const readers = files.map(file => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, data: reader.result, uploadedAt: new Date().toISOString() });
      reader.readAsDataURL(file);
    }));
    Promise.all(readers).then(results => {
      const updated = [...screenshots, ...results];
      setScreenshots(updated);
      onUpdate(influencer.id, { screenshots: updated });
      setUploading(false);
      notify(`${results.length} screenshot${results.length > 1 ? "s" : ""} uploaded`);
    });
    if (e.target) e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e);
  };

  const removeScreenshot = (idx) => {
    const updated = screenshots.filter((_, i) => i !== idx);
    setScreenshots(updated);
    onUpdate(influencer.id, { screenshots: updated });
    notify("Screenshot removed", "neutral");
  };

  // AI Screenshot Analyzer — sends to /api/claude proxy
  const analyzeScreenshots = async () => {
    if (!screenshots.length) return notify("Upload screenshots first", "error");
    setAnalyzing(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const imageContents = screenshots.slice(0, 5).map(ss => ({
        type: "image",
        source: { type: "base64", media_type: ss.data.match(/data:(.*?);/)?.[1] || "image/png", data: ss.data.split(",")[1] }
      }));

      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              ...imageContents,
              {
                type: "text",
                text: `Analyze these social media analytics screenshots. Extract ALL numerical data you can find. Return ONLY valid JSON with no other text, in this exact format:
{
  "followers": <number or null>,
  "engagement_rate": <number as percentage or null>,
  "avg_views": <number or null>,
  "avg_likes": <number or null>,
  "avg_comments": <number or null>,
  "avg_shares": <number or null>,
  "reach": <number or null>,
  "impressions": <number or null>,
  "audience_gender_male": <percentage number or null>,
  "audience_gender_female": <percentage number or null>,
  "top_locations": [<string>, <string>, <string>] or [],
  "top_age_range": <string like "25-34" or null>,
  "growth_rate": <string like "+2.5%" or null>,
  "platform_detected": <string like "Instagram" or "TikTok" or null>,
  "account_name": <string or null>,
  "additional_metrics": [{"label": "metric name", "value": "metric value"}]
}`
              }
            ]
          }]
        })
      });
      clearTimeout(timeout);

      // Route not deployed = running npm run dev or missing /api folder
      if (response.status === 404) {
        setAnalyzing(false);
        notify("⚠️ /api/claude not found — run `vercel dev` locally or check Vercel deployment.", "error");
        console.error("[MediaKit AI] /api/claude returned 404. Need `vercel dev` or Vercel deploy.");
        return;
      }

      // Verify JSON before parsing
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setAnalyzing(false);
        const preview = (await response.text()).slice(0, 200);
        notify(`⚠️ /api/claude returned non-JSON (HTTP ${response.status}). Check function logs.`, "error");
        console.error("[MediaKit AI] Non-JSON response:", preview);
        return;
      }

      const data = await response.json();

      // Proxy-level errors (no API key, etc)
      if (!response.ok || data.error) {
        setAnalyzing(false);
        const msg = data.error?.message || data.error || `HTTP ${response.status}`;
        // Most common: ANTHROPIC_API_KEY not set on Vercel
        if (String(msg).includes("ANTHROPIC_API_KEY")) {
          notify("⚠️ ANTHROPIC_API_KEY not set on Vercel. Settings → Env Vars → add it → redeploy.", "error");
        } else {
          notify(`AI analysis failed: ${msg}`, "error");
        }
        console.error("[MediaKit AI] API error:", data);
        return;
      }

      const text = data.content?.map(c => c.text || "").join("") || "";
      if (!text) {
        setAnalyzing(false);
        notify("AI returned empty response — try again or use manual entry", "error");
        console.error("[MediaKit AI] Empty content:", data);
        return;
      }

      const cleaned = text.replace(/```json|```/g, "").trim();
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        // Fallback: grab first {...} block
        const match = cleaned.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("No JSON found in AI response");
        parsed = JSON.parse(match[0]);
      }

      setAiResults(parsed);
      onUpdate(influencer.id, { aiAnalysis: parsed });

      // Auto-fill profile fields if AI found data and current values are empty/zero
      const updates = {};
      if (parsed.followers && !influencer.followers) updates.followers = parsed.followers;
      if (parsed.engagement_rate && !influencer.engagement) updates.engagement = parsed.engagement_rate;
      if (parsed.avg_views && !influencer.avgViews) updates.avgViews = parsed.avg_views;
      if (parsed.avg_likes && !influencer.avgLikes) updates.avgLikes = parsed.avg_likes;
      if (parsed.avg_comments && !influencer.avgComments) updates.avgComments = parsed.avg_comments;
      if (parsed.platform_detected && influencer.topPlatform === "Instagram") updates.topPlatform = parsed.platform_detected;
      if (Object.keys(updates).length > 0) onUpdate(influencer.id, updates);

      setAnalyzing(false);
      notify("✓ AI analysis complete — data extracted!");
    } catch (err) {
      clearTimeout(timeout);
      setAnalyzing(false);
      if (err.name === "AbortError") {
        notify("AI analysis timed out (60s). Try fewer/smaller screenshots.", "error");
      } else {
        notify(`AI analysis failed: ${err.message}`, "error");
      }
      console.error("[MediaKit AI] Exception:", err);
    }
  };

  if (!influencer) return <EmptyState icon="📋" title="Select a creator" subtitle="Go to Profiles to add or select an influencer, then generate their professional media kit here." />;

  const rate = influencer.rate || calcRate(influencer.followers, influencer.engagement);

  if (preview) return <FullMediaKit influencer={influencer} rate={rate} screenshots={screenshots} aiResults={aiResults} onBack={() => setPreview(false)} />;

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Media Kit Studio" subtitle={`Creating kit for @${influencer.handle}`}
        right={<Btn variant="success" onClick={() => setPreview(true)}>⚡ Generate Media Kit</Btn>} />

      {/* Recent Posts grid — shown when creator was imported via JSON */}
      {influencer.recentPosts && influencer.recentPosts.length > 0 && (
        <Card animate style={{ marginBottom: 16, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            {influencer.profilePic && (
              <Avatar name={influencer.name || influencer.handle} src={influencer.profilePic} size={44} />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: T.white, margin: 0 }}>Recent Posts — @{influencer.handle}</h3>
              <p style={{ fontSize: 11, color: T.textMuted, margin: "2px 0 0" }}>
                {influencer.recentPosts.length} posts imported · will auto-populate your media kit
              </p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8 }}>
            {influencer.recentPosts.slice(0, 6).map((p, i) => (
              <a key={i} href={p.url || "#"} target="_blank" rel="noreferrer"
                style={{
                  position: "relative", aspectRatio: "1/1", borderRadius: T.radiusXs,
                  overflow: "hidden", background: "rgba(255,255,255,0.04)",
                  border: `1px solid ${T.border}`, display: "block",
                  textDecoration: "none",
                }}>
                {p.thumbnailUrl && (
                  <img src={p.thumbnailUrl} alt="" referrerPolicy="no-referrer"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    onError={(e) => { e.target.style.display = "none"; }} />
                )}
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  padding: "6px 8px", background: "linear-gradient(transparent, rgba(0,0,0,0.85))",
                  fontSize: 10, color: "#fff", fontFamily: T.mono, display: "flex", gap: 6, flexWrap: "wrap",
                }}>
                  {p.likes != null && <span>♥ {fmtNum(p.likes)}</span>}
                  {p.comments != null && <span>💬 {fmtNum(p.comments)}</span>}
                  {p.views != null && p.views > 0 && <span>▶ {fmtNum(p.views)}</span>}
                </div>
              </a>
            ))}
          </div>
        </Card>
      )}

      {/* Screenshot Upload + AI Analyzer */}
      <Card animate style={{ marginBottom: 16, border: `1px solid ${dragOver ? T.accent : T.greenBorder}`, transition: "border 0.2s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, marginBottom: 3 }}>📸 Analytics Screenshots + AI Analyzer</h3>
            <p style={{ fontSize: 12, color: T.textMuted, lineHeight: 1.5 }}>
              Upload screenshots from any analytics dashboard. Our AI will extract follower counts, engagement rates, demographics, and more — auto-filling your profile and media kit.
            </p>
          </div>
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: "none" }} />
            <Btn variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? "⟳ Uploading..." : "＋ Upload"}
            </Btn>
            {screenshots.length > 0 && (
              <Btn variant="primary" onClick={analyzeScreenshots} disabled={analyzing}>
                {analyzing ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◐</span> Analyzing...
                  </span>
                ) : "🤖 AI Analyze"}
              </Btn>
            )}
          </div>
        </div>

        {screenshots.length === 0 ? (
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              padding: "40px 20px", borderRadius: T.radiusSm,
              border: `2px dashed ${dragOver ? T.accent : T.border}`,
              textAlign: "center", cursor: "pointer", transition: "all 0.3s",
              background: dragOver ? T.accentDim : "rgba(255,255,255,0.01)",
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 10, transition: "transform 0.3s", transform: dragOver ? "scale(1.1)" : "scale(1)" }}>📊</div>
            <p style={{ fontSize: 14, color: dragOver ? T.accent : T.textMuted, marginBottom: 4, fontWeight: 600 }}>
              {dragOver ? "Drop screenshots here!" : "Drag & drop analytics screenshots here"}
            </p>
            <p style={{ fontSize: 12, color: T.textDim }}>or click to browse · Supports Instagram Insights, TikTok Analytics, YouTube Studio, Twitter/X Analytics</p>
            <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
              {["Instagram Insights", "TikTok Analytics", "YouTube Studio", "Twitter Analytics"].map(p => (
                <span key={p} style={{ fontSize: 10, padding: "3px 10px", borderRadius: 6, background: T.surface, border: `1px solid ${T.border}`, color: T.textDim }}>{p}</span>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 8 }}
            >
              {screenshots.map((ss, i) => (
                <div key={i} style={{
                  position: "relative", borderRadius: T.radiusSm, overflow: "hidden",
                  border: `1px solid ${T.border}`, background: T.surface,
                  transition: "all 0.2s",
                }}>
                  <img src={ss.data} alt={ss.name} style={{ width: "100%", height: 130, objectFit: "cover", display: "block" }} />
                  <div style={{ padding: "6px 8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 9, color: T.textDim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{ss.name}</span>
                    <Btn variant="ghost" size="xs" onClick={() => removeScreenshot(i)} style={{ padding: "2px 6px" }}>✕</Btn>
                  </div>
                </div>
              ))}
              <div onClick={() => fileRef.current?.click()} style={{
                minHeight: 160, borderRadius: T.radiusSm, border: `2px dashed ${T.border}`,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                cursor: "pointer", transition: "all 0.2s", gap: 4,
              }}>
                <span style={{ fontSize: 20, color: T.textDim }}>＋</span>
                <span style={{ fontSize: 10, color: T.textDim }}>Add More</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* AI Analysis Results */}
      {aiResults && !aiResults.error && (
        <Card animate style={{ marginBottom: 16, border: `1px solid ${T.accentBorder}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 18 }}>🤖</span>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, margin: 0 }}>AI-Extracted Analytics</h3>
            <Badge color={T.green}>Auto-detected</Badge>
            {aiResults.platform_detected && <Badge color={T.blue}>{aiResults.platform_detected}</Badge>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
            {[
              aiResults.followers && { label: "Followers", value: fmtNum(aiResults.followers), color: T.accent },
              aiResults.engagement_rate && { label: "Engagement", value: `${aiResults.engagement_rate}%`, color: T.green },
              aiResults.avg_views && { label: "Avg Views", value: fmtNum(aiResults.avg_views), color: T.blue },
              aiResults.avg_likes && { label: "Avg Likes", value: fmtNum(aiResults.avg_likes), color: T.rose },
              aiResults.avg_comments && { label: "Avg Comments", value: fmtNum(aiResults.avg_comments), color: T.amber },
              aiResults.reach && { label: "Reach", value: fmtNum(aiResults.reach), color: T.cyan },
              aiResults.impressions && { label: "Impressions", value: fmtNum(aiResults.impressions), color: T.accent },
              aiResults.growth_rate && { label: "Growth", value: aiResults.growth_rate, color: T.green },
              aiResults.audience_gender_male && { label: "Male", value: `${aiResults.audience_gender_male}%`, color: T.blue },
              aiResults.audience_gender_female && { label: "Female", value: `${aiResults.audience_gender_female}%`, color: T.rose },
              aiResults.top_age_range && { label: "Top Age", value: aiResults.top_age_range, color: T.amber },
            ].filter(Boolean).map((m, i) => (
              <div key={i} style={{
                textAlign: "center", padding: "12px 8px", borderRadius: T.radiusXs,
                background: `${m.color}08`, border: `1px solid ${m.color}15`,
              }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: m.color, fontFamily: T.mono }}>{m.value}</div>
                <div style={{ fontSize: 9, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 3 }}>{m.label}</div>
              </div>
            ))}
          </div>
          {aiResults.top_locations?.length > 0 && (
            <div style={{ marginTop: 10, display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: T.textDim }}>Top Locations:</span>
              {aiResults.top_locations.map((loc, i) => <Badge key={i} color={T.textMuted}>{loc}</Badge>)}
            </div>
          )}
          {aiResults.additional_metrics?.length > 0 && (
            <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {aiResults.additional_metrics.map((m, i) => (
                <div key={i} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 6, background: T.surface, border: `1px solid ${T.border}` }}>
                  <span style={{ color: T.textDim }}>{m.label}: </span>
                  <span style={{ color: T.white, fontWeight: 600, fontFamily: T.mono }}>{m.value}</span>
                </div>
              ))}
            </div>
          )}
          <Btn variant="outline" size="sm" onClick={() => {
            const updates = {};
            if (aiResults.followers) updates.followers = aiResults.followers;
            if (aiResults.engagement_rate) updates.engagement = aiResults.engagement_rate;
            if (aiResults.avg_views) updates.avgViews = aiResults.avg_views;
            if (aiResults.avg_likes) updates.avgLikes = aiResults.avg_likes;
            if (aiResults.avg_comments) updates.avgComments = aiResults.avg_comments;
            if (aiResults.platform_detected) updates.topPlatform = aiResults.platform_detected;
            onUpdate(influencer.id, updates);
            notify("Profile updated with AI data!");
          }} style={{ marginTop: 12 }}>
            ↑ Apply All to Profile
          </Btn>
        </Card>
      )}

      {aiResults?.error && (
        <Card animate style={{ marginBottom: 16, border: `1px solid rgba(248,113,113,0.2)`, padding: 16 }}>
          <p style={{ fontSize: 13, color: T.red, margin: 0 }}>
            ⚠ AI analysis couldn't process the screenshots. This can happen if the images are low resolution or the analytics layout is unusual. Try uploading clearer screenshots, or enter your stats manually in the Profile tab.
          </p>
        </Card>
      )}

      {/* Kit Preview Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
        <Card animate>
          <h4 style={{ fontSize: 12, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>Profile Overview</h4>
          <InfoRow label="Creator" value={influencer.name || influencer.handle} />
          <InfoRow label="Handle" value={`@${influencer.handle}`} accent />
          <InfoRow label="Platform" value={influencer.topPlatform} />
          <InfoRow label="Niche" value={influencer.niche} />
          <InfoRow label="Tier" value={tierLabel(influencer.followers)} />
          <InfoRow label="Location" value={influencer.location || "—"} />
          {influencer.website && <InfoRow label="Website" value={influencer.website} />}
        </Card>

        <Card animate style={{ animationDelay: "0.05s" }}>
          <h4 style={{ fontSize: 12, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>Performance</h4>
          <InfoRow label="Followers" value={fmtNum(influencer.followers)} />
          <InfoRow label="Engagement Rate" value={`${influencer.engagement}%`} color={influencer.engagement > 3 ? T.green : T.amber} />
          <InfoRow label="Avg Views" value={influencer.avgViews ? fmtNum(influencer.avgViews) : "—"} />
          <InfoRow label="Avg Likes" value={influencer.avgLikes ? fmtNum(influencer.avgLikes) : "—"} />
          <InfoRow label="Avg Comments" value={influencer.avgComments ? fmtNum(influencer.avgComments) : "—"} />
          <InfoRow label="Est. Reach/Post" value={fmtNum(Math.round(influencer.followers * (influencer.engagement / 100) * 3))} />
        </Card>

        <Card animate style={{ animationDelay: "0.1s" }}>
          <h4 style={{ fontSize: 12, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>Rate Card</h4>
          <InfoRow label="Single Post" value={fmtMoney(rate)} color={T.green} />
          <InfoRow label="Story / Reel" value={fmtMoney(Math.round(rate * 0.6))} />
          <InfoRow label="Video (60s)" value={fmtMoney(Math.round(rate * 1.5))} />
          <InfoRow label="Bundle (3 posts)" value={fmtMoney(Math.round(rate * 2.5))} color={T.green} />
          <InfoRow label="Ambassador /mo" value={fmtMoney(Math.round(rate * 4))} />
          <InfoRow label="UGC License" value={fmtMoney(Math.round(rate * 0.8))} />
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value, color, accent }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${T.border}` }}>
      <span style={{ fontSize: 12, color: T.textMuted }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: color || (accent ? T.accent : T.white), fontFamily: T.mono }}>{value}</span>
    </div>
  );
}

// ─── FULL MEDIA KIT (5 DISTINCT LAYOUTS) ───
const MK_TEMPLATES = [
  { id: "blush", name: "Blush Editorial" },
  { id: "minimal", name: "Clean Minimal" },
  { id: "bold", name: "Bold Impact" },
  { id: "earthy", name: "Earthy Luxe" },
  { id: "noir", name: "Dark Elegant" },
];

function FullMediaKit({ influencer, rate, screenshots, aiResults, onBack }) {
  const [tplIdx, setTplIdx] = useState(0);
  const kitRef = useRef(null);
  const profilePhotoRef = useRef(null);
  const contentPhotoRef = useRef(null);

  // Auto-seed photos from imported JSON: profile pic + recent post thumbnails.
  // User uploads still override (setProfilePhoto/setContentPhotos below).
  const [profilePhoto, setProfilePhoto] = useState(influencer.profilePic || null);
  const [contentPhotos, setContentPhotos] = useState(
    (influencer.recentPosts || [])
      .map(p => p.thumbnailUrl)
      .filter(Boolean)
      .slice(0, 6)
  );
  const tpl = MK_TEMPLATES[tplIdx];
  const reach = Math.round(influencer.followers * (influencer.engagement / 100) * 3);
  const tier = tierLabel(influencer.followers);
  const dateStr = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const initials = (influencer.name || influencer.handle).split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const handleProfileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfilePhoto(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleContentUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    Promise.all(files.map(f => new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(f); })))
      .then(results => setContentPhotos(p => [...p, ...results].slice(0, 6)));
    e.target.value = "";
  };

  const downloadKit = async () => {
    const el = kitRef.current;
    if (!el) return;
    try {
      const { default: h2c } = await import("https://esm.sh/html2canvas@1.4.1");
      const canvas = await h2c(el, { scale: 2, backgroundColor: null, useCORS: true });
      const a = document.createElement("a");
      a.download = `${influencer.handle}-media-kit-${tpl.id}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch { navigator.clipboard.writeText(el.innerText); }
  };

  const stats = [
    { l: "Followers", v: fmtNum(influencer.followers) },
    { l: "Engagement", v: `${influencer.engagement}%` },
    { l: "Avg Views", v: influencer.avgViews ? fmtNum(influencer.avgViews) : null },
    { l: "Avg Likes", v: influencer.avgLikes ? fmtNum(influencer.avgLikes) : null },
    { l: "Reach", v: fmtNum(reach) },
  ].filter(s => s.v);
  const rateCard = [
    { n: "Feed Post", p: fmtMoney(rate) },
    { n: "Story / Reel", p: fmtMoney(Math.round(rate * 0.6)) },
    { n: "Video (60s)", p: fmtMoney(Math.round(rate * 1.5)) },
    { n: "3-Post Bundle", p: fmtMoney(Math.round(rate * 2.5)) },
    { n: "Ambassador /mo", p: fmtMoney(Math.round(rate * 4)) },
  ];
  const svcs = ["Sponsored Posts", "Product Reviews", "Social Media Takeovers", "Brand Ambassadorships", "UGC Content", "Giveaways", "Affiliate Marketing", "Event Coverage"];
  const bio = influencer.bio || `${influencer.name || influencer.handle} is a ${influencer.niche.toLowerCase()} creator who connects with audiences through authentic, high-quality content that drives real engagement and results for brand partners.`;
  const Photo = ({ sz = 180, rd = 14, st }) => (
    <div onClick={() => profilePhotoRef.current?.click()} title="Click to upload photo" style={{ width: sz, height: sz, borderRadius: rd, background: profilePhoto ? "transparent" : "linear-gradient(135deg, #c9a87c, #8b6b5a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: sz * 0.28, fontWeight: 800, color: "#fff", letterSpacing: 2, flexShrink: 0, overflow: "hidden", cursor: "pointer", position: "relative", ...st }}>
      {profilePhoto ? (
        <img src={profilePhoto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <>
          {initials}
          <div style={{ position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)", fontSize: 9, color: "rgba(255,255,255,0.7)", background: "rgba(0,0,0,0.4)", padding: "1px 8px", borderRadius: 4, whiteSpace: "nowrap" }}>click to add photo</div>
        </>
      )}
    </div>
  );

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      {/* Hidden file inputs */}
      <input ref={profilePhotoRef} type="file" accept="image/*" onChange={handleProfileUpload} style={{ display: "none" }} />
      <input ref={contentPhotoRef} type="file" accept="image/*" multiple onChange={handleContentUpload} style={{ display: "none" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 6 }}>
        <Btn variant="secondary" onClick={onBack}>← Back</Btn>
        <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
          {MK_TEMPLATES.map((t, i) => (
            <button key={t.id} onClick={() => setTplIdx(i)} style={{ padding: "5px 12px", borderRadius: 8, border: tplIdx === i ? `2px solid ${T.accent}` : `1px solid ${T.border}`, background: tplIdx === i ? T.accentDim : T.surface, color: tplIdx === i ? T.accent : T.textMuted, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{t.name}</button>
          ))}
          <Btn variant="outline" onClick={() => contentPhotoRef.current?.click()} size="sm">＋ Content Photos</Btn>
          <Btn variant="success" onClick={downloadKit} size="sm">↓ Download</Btn>
        </div>
      </div>

      {/* Content photos preview strip */}
      {contentPhotos.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 10, overflowX: "auto", paddingBottom: 4 }}>
          {contentPhotos.map((p, i) => (
            <div key={i} style={{ position: "relative", flexShrink: 0 }}>
              <img src={p} alt="" style={{ height: 50, width: 50, objectFit: "cover", borderRadius: 6, border: `1px solid ${T.border}` }} />
              <button onClick={() => setContentPhotos(prev => prev.filter((_, idx) => idx !== i))} style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: "50%", border: "none", background: T.red, color: "#fff", fontSize: 9, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
          ))}
          <div onClick={() => contentPhotoRef.current?.click()} style={{ height: 50, width: 50, borderRadius: 6, border: `2px dashed ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 16, color: T.textDim, flexShrink: 0 }}>＋</div>
        </div>
      )}

      <div ref={kitRef}>
        {/* ═══ 1. BLUSH EDITORIAL ═══ */}
        {tpl.id === "blush" && (
          <div style={{ background: "#f2e0d5", borderRadius: 14, overflow: "hidden", fontFamily: "'Outfit',sans-serif", color: "#3d2c22" }}>
            <div style={{ display: "grid", gridTemplateColumns: "5fr 6fr", minHeight: 340 }}>
              <div style={{ padding: "36px 28px", display: "flex", flexDirection: "column" }}>
                <Photo sz={200} rd={14} st={{ marginBottom: 20 }} />
                <h3 style={{ margin: "0 0 6px", fontSize: 13, fontWeight: 700, color: "#8b6b5a", textTransform: "uppercase", letterSpacing: "0.12em" }}>Contact Me</h3>
                {influencer.email && <p style={{ margin: "3px 0", fontSize: 12, color: "#5a4438" }}>{influencer.email}</p>}
                {influencer.website && <p style={{ margin: "3px 0", fontSize: 12, color: "#5a4438" }}>{influencer.website}</p>}
                {influencer.location && <p style={{ margin: "3px 0", fontSize: 12, color: "#8b6b5a" }}>{influencer.location}</p>}
                <div style={{ marginTop: "auto", paddingTop: 20 }}>
                  <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#8b6b5a", textTransform: "uppercase", letterSpacing: "0.12em" }}>Audience & Analytics</h3>
                  {stats.map(s => (
                    <div key={s.l} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: 22, fontWeight: 900, color: "#8b6b5a", minWidth: 70 }}>{s.v}</span>
                      <span style={{ fontSize: 11, color: "#a08472", textTransform: "uppercase" }}>{s.l}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ padding: "36px 32px 36px 8px" }}>
                <h1 style={{ margin: 0, fontSize: 36, fontWeight: 900, color: "#8b6b5a", lineHeight: 1.1 }}>@{influencer.handle}</h1>
                <div style={{ width: 60, height: 3, background: "#8b6b5a", borderRadius: 2, margin: "14px 0 18px" }} />
                <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700 }}>About Me</h3>
                <p style={{ margin: "0 0 22px", fontSize: 13, lineHeight: 1.75, color: "#5a4438" }}>{bio}</p>
                <h3 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 700 }}>Services</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {svcs.map(s => <span key={s} style={{ fontSize: 12, color: "#5a4438" }}>• {s}</span>)}
                </div>
              </div>
            </div>
            <div style={{ padding: "20px 28px", background: "rgba(139,107,90,0.08)" }}>
              <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#8b6b5a", textTransform: "uppercase", letterSpacing: "0.12em" }}>Collaboration Rates</h3>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {rateCard.map(r => (
                  <div key={r.n} style={{ padding: "10px 18px", borderRadius: 10, background: "rgba(139,107,90,0.12)", textAlign: "center", minWidth: 100 }}>
                    <div style={{ fontSize: 10, color: "#a08472", textTransform: "uppercase" }}>{r.n}</div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#5a4438" }}>{r.p}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: "10px 28px", background: "#8b6b5a", textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
              {influencer.name || influencer.handle} · {tier} {influencer.niche} Creator · {dateStr}
            </div>
          </div>
        )}

        {/* ═══ 2. CLEAN MINIMAL ═══ */}
        {tpl.id === "minimal" && (
          <div style={{ background: "#fafaf8", borderRadius: 14, overflow: "hidden", fontFamily: "'Outfit',serif", color: "#1a1a1a" }}>
            <div style={{ padding: "44px 44px 28px", textAlign: "center", borderBottom: "1px solid #e8e6e1" }}>
              <Photo sz={110} rd={999} st={{ margin: "0 auto 14px", border: "3px solid #e8e6e1" }} />
              <h1 style={{ margin: 0, fontSize: 30, fontWeight: 300, letterSpacing: "0.08em" }}>{influencer.name || influencer.handle}</h1>
              <p style={{ margin: "6px 0 0", fontSize: 14, color: "#888", letterSpacing: "0.05em" }}>{influencer.niche} · @{influencer.handle}</p>
              {influencer.location && <p style={{ margin: "3px 0 0", fontSize: 12, color: "#aaa" }}>{influencer.location}</p>}
            </div>
            <div style={{ padding: "24px 44px", maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
              <p style={{ fontSize: 13, lineHeight: 1.85, color: "#555", fontStyle: "italic" }}>{bio}</p>
            </div>
            <div style={{ padding: "0 44px 28px", display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap" }}>
              {stats.map(s => (
                <div key={s.l} style={{ textAlign: "center" }}>
                  <div style={{ width: 72, height: 72, borderRadius: "50%", border: "2px solid #1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px" }}>
                    <span style={{ fontSize: 17, fontWeight: 700 }}>{s.v}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "0.12em" }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "20px 44px 28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, borderTop: "1px solid #e8e6e1" }}>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.15em" }}>Services</h3>
                {svcs.slice(0, 5).map(s => <p key={s} style={{ margin: "5px 0", fontSize: 12, color: "#444" }}>• {s}</p>)}
              </div>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 600, color: "#888", textTransform: "uppercase", letterSpacing: "0.15em" }}>Rates</h3>
                {rateCard.map(r => (
                  <div key={r.n} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #f0eeea" }}>
                    <span style={{ fontSize: 12, color: "#666" }}>{r.n}</span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{r.p}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: "16px 44px", background: "#f0eeea", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{influencer.email || `${influencer.handle}@creator.com`}</p>
              <p style={{ margin: "3px 0 0", fontSize: 10, color: "#aaa" }}>{dateStr}</p>
            </div>
          </div>
        )}

        {/* ═══ 3. BOLD IMPACT ═══ */}
        {tpl.id === "bold" && (
          <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", fontFamily: "'Outfit',sans-serif" }}>
            <div style={{ background: "linear-gradient(135deg,#FF6B35,#F7C948)", padding: "40px 38px", display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
              <Photo sz={130} rd={18} st={{ border: "4px solid rgba(255,255,255,0.3)" }} />
              <div>
                <h1 style={{ margin: 0, fontSize: 32, fontWeight: 900, color: "#fff" }}>{influencer.name || influencer.handle}</h1>
                <p style={{ margin: "4px 0 0", fontSize: 16, color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>@{influencer.handle} · {influencer.niche}</p>
                <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
                  {[tier, influencer.topPlatform, influencer.location].filter(Boolean).map((t, i) => (
                    <span key={i} style={{ padding: "3px 10px", borderRadius: 16, fontSize: 10, fontWeight: 700, background: "rgba(255,255,255,0.2)", color: "#fff" }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ padding: "22px 38px" }}><p style={{ fontSize: 13, lineHeight: 1.7, color: "#444", margin: 0 }}>{bio}</p></div>
            <div style={{ padding: "0 38px 22px", display: "grid", gridTemplateColumns: `repeat(${stats.length},1fr)`, gap: 8 }}>
              {stats.map(s => (
                <div key={s.l} style={{ background: "#FFF5EB", borderRadius: 10, padding: "14px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#FF6B35" }}>{s.v}</div>
                  <div style={{ fontSize: 8, color: "#b87a4a", textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.06em", marginTop: 3 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "0 38px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 800, color: "#FF6B35", textTransform: "uppercase", letterSpacing: "0.1em" }}>Rates</h3>
                {rateCard.map(r => (
                  <div key={r.n} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f5f0eb" }}>
                    <span style={{ fontSize: 12, color: "#666" }}>{r.n}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#FF6B35" }}>{r.p}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 800, color: "#FF6B35", textTransform: "uppercase", letterSpacing: "0.1em" }}>Services</h3>
                {svcs.map(s => <p key={s} style={{ margin: "5px 0", fontSize: 12, color: "#555" }}>{s}</p>)}
              </div>
            </div>
            <div style={{ padding: "16px 38px", background: "linear-gradient(135deg,#FF6B35,#F7C948)", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#fff" }}>{influencer.email || `${influencer.handle}@creator.com`}</p>
            </div>
          </div>
        )}

        {/* ═══ 4. EARTHY LUXE ═══ */}
        {tpl.id === "earthy" && (
          <div style={{ background: "#faf7f4", borderRadius: 14, overflow: "hidden", fontFamily: "'Outfit',sans-serif", color: "#2c2420" }}>
            <div style={{ display: "grid", gridTemplateColumns: "5fr 7fr" }}>
              <div style={{ background: "#c4a882", padding: "36px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Photo sz={160} rd={12} st={{ marginBottom: 18, border: "3px solid rgba(255,255,255,0.3)" }} />
                <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Demographics</h3>
                <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                  {stats.slice(0, 3).map(s => (
                    <div key={s.l} style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{s.v}</span>
                      <span style={{ fontSize: 7, color: "rgba(255,255,255,0.5)", textTransform: "uppercase" }}>{s.l}</span>
                    </div>
                  ))}
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Services</h3>
                {svcs.slice(0, 4).map(s => <p key={s} style={{ margin: "3px 0", fontSize: 11, color: "rgba(255,255,255,0.8)" }}>• {s}</p>)}
                <div style={{ marginTop: "auto", paddingTop: 16 }}>
                  <h3 style={{ margin: "0 0 6px", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.15em" }}>Contact</h3>
                  <p style={{ margin: "2px 0", fontSize: 11, color: "rgba(255,255,255,0.85)" }}>{influencer.email || `${influencer.handle}@creator.com`}</p>
                  {influencer.location && <p style={{ margin: "2px 0", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>{influencer.location}</p>}
                </div>
              </div>
              <div style={{ padding: "36px 32px" }}>
                <h1 style={{ margin: 0, fontSize: 28, fontWeight: 300 }}>{influencer.name || influencer.handle}</h1>
                <p style={{ margin: "4px 0 20px", fontSize: 13, color: "#9c8575", letterSpacing: "0.04em" }}>{influencer.niche} Creator</p>
                <div style={{ fontStyle: "italic", fontSize: 22, color: "#c4a882", marginBottom: 16, fontWeight: 300 }}>About me</div>
                <p style={{ margin: "0 0 24px", fontSize: 13, lineHeight: 1.8, color: "#5a4a40" }}>{bio}</p>
                <div style={{ padding: 14, borderRadius: 10, background: "#c4a882", marginBottom: 16 }}>
                  <h3 style={{ margin: "0 0 6px", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.15em", textAlign: "center" }}>Collaboration Rates</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                    {rateCard.map(r => (
                      <div key={r.n} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>{r.n}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{r.p}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p style={{ fontSize: 12, color: "#9c8575", textAlign: "center" }}>@{influencer.handle}</p>
              </div>
            </div>
            <div style={{ padding: "10px 24px", background: "#c4a882", textAlign: "center", fontSize: 10, color: "rgba(255,255,255,0.5)" }}>
              {influencer.website || `www.${influencer.handle}.com`} · {dateStr}
            </div>
          </div>
        )}

        {/* ═══ 5. DARK ELEGANT ═══ */}
        {tpl.id === "noir" && (
          <div style={{ background: "linear-gradient(160deg,#0a0a0f,#14141f,#0d0d15)", borderRadius: 14, overflow: "hidden", fontFamily: "'Outfit',sans-serif", color: "#e4e4e7" }}>
            <div style={{ padding: "40px 38px 30px", display: "flex", gap: 24, alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <Photo sz={120} rd={14} st={{ border: "2px solid rgba(167,139,250,0.3)" }} />
              <div>
                <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, background: "linear-gradient(135deg,#a78bfa,#f472b6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{influencer.name || influencer.handle}</h1>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#71717a" }}>{tier} {influencer.niche} Creator · @{influencer.handle}</p>
                <p style={{ margin: "10px 0 0", fontSize: 12, color: "#a1a1aa", lineHeight: 1.6 }}>{bio}</p>
              </div>
            </div>
            <div style={{ padding: "22px 38px", display: "grid", gridTemplateColumns: `repeat(${stats.length},1fr)`, gap: 8 }}>
              {stats.map(s => (
                <div key={s.l} style={{ textAlign: "center", padding: "16px 6px", borderRadius: 10, background: "rgba(167,139,250,0.06)", border: "1px solid rgba(167,139,250,0.1)" }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#a78bfa", fontFamily: T.mono }}>{s.v}</div>
                  <div style={{ fontSize: 8, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 3 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: "0 38px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 800, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.08em" }}>Rates</h3>
                {rateCard.map(r => (
                  <div key={r.n} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <span style={{ fontSize: 12, color: "#71717a" }}>{r.n}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#e4e4e7", fontFamily: T.mono }}>{r.p}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3 style={{ margin: "0 0 10px", fontSize: 10, fontWeight: 800, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.08em" }}>Services</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {svcs.map(s => <span key={s} style={{ padding: "3px 9px", borderRadius: 5, fontSize: 10, fontWeight: 600, background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.12)", color: "#a78bfa" }}>{s}</span>)}
                </div>
              </div>
            </div>
            <div style={{ padding: "16px 38px", background: "rgba(167,139,250,0.06)", borderTop: "1px solid rgba(255,255,255,0.04)", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{influencer.email || `${influencer.handle}@creator.com`}</p>
              <p style={{ margin: "3px 0 0", fontSize: 10, color: "#52525b" }}>{dateStr}</p>
            </div>
          </div>
        )}

        {/* ═══ CONTENT GALLERY (all templates) ═══ */}
        {contentPhotos.length > 0 && (
          <div style={{ padding: "20px 28px", background: tpl.id === "bold" || tpl.id === "noir" ? "#111" : tpl.id === "blush" ? "#f2e0d5" : tpl.id === "earthy" ? "#1a1815" : "#fafaf8" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: tpl.id === "bold" || tpl.id === "noir" || tpl.id === "earthy" ? "rgba(255,255,255,0.6)" : "#888" }}>Content Highlights</h3>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(contentPhotos.length, 3)}, 1fr)`, gap: 8 }}>
              {contentPhotos.slice(0, 6).map((p, i) => (
                <div key={i} style={{ borderRadius: 8, overflow: "hidden", aspectRatio: "1", background: "#222" }}>
                  <img src={p} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── DEALS TAB ───
function DealsTab({ influencer, deals, onAddDeal, notify }) {
  const [brands, setBrands] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [strategy, setStrategy] = useState("direct");
  const [draft, setDraft] = useState(null);

  const scan = () => {
    if (!influencer) return;
    setScanning(true);
    setTimeout(() => {
      const primary = BRAND_DATABASE.filter(b => b.niches.includes(influencer.niche));
      const secondary = BRAND_DATABASE.filter(b => !primary.includes(b) && b.niches.some(n => NICHES.indexOf(n) < 8)).slice(0, 5);
      const all = [...primary, ...secondary].sort(() => 0.5 - Math.random()).slice(0, 12);
      setBrands(all);
      setScanning(false);
      notify(`Found ${all.length} matching brands`);
    }, 1800);
  };

  const makeDraft = (brand) => {
    const r = influencer.rate || calcRate(influencer.followers, influencer.engagement);
    setDraft({
      brand,
      subject: `Collaboration Inquiry — @${influencer.handle} × ${brand.name}`,
      body: `Hi ${brand.name} Partnerships Team,\n\nMy name is ${influencer.name || influencer.handle} (@${influencer.handle}), and I'm a ${influencer.niche.toLowerCase()} content creator on ${influencer.topPlatform} with ${fmtNum(influencer.followers)} followers and a ${influencer.engagement}% engagement rate.\n\nI've been following ${brand.name} closely and genuinely love what you're building. I believe my audience — which is highly engaged in the ${influencer.niche.toLowerCase()} space — aligns perfectly with your brand's target demographic.\n\nHere's a quick snapshot of what I can offer:\n\n  • Sponsored Feed Post — ${fmtMoney(r)}\n  • Story/Reel Series — ${fmtMoney(Math.round(r * 0.6))}\n  • Video Content (60s) — ${fmtMoney(Math.round(r * 1.5))}\n  • 3-Post Bundle — ${fmtMoney(Math.round(r * 2.5))}\n  • Monthly Ambassador — ${fmtMoney(Math.round(r * 4))}/month\n\nI'd love to explore how we can create authentic, high-performing content together. I can share my full media kit with detailed analytics and audience demographics.\n\nWould you be open to a quick call this week?\n\nBest regards,\n${influencer.name || influencer.handle}\n${influencer.email || `@${influencer.handle}`}`,
    });
  };

  const addToPipeline = (brand) => {
    onAddDeal({
      influencerId: influencer.id,
      influencerHandle: influencer.handle,
      brandName: brand.name,
      brandContact: brand.email,
      stage: "prospect",
      value: influencer.rate || calcRate(influencer.followers, influencer.engagement),
      notes: `Matched via ${influencer.niche} niche · Budget: ${brand.budget}`,
      type: "Sponsored Content",
    });
  };

  if (!influencer) return <EmptyState icon="💰" title="Select a creator" subtitle="Choose an influencer from Profiles to start finding brand deals for them." />;

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Deal Finder" subtitle={`Sourcing deals for @${influencer.handle} · ${influencer.niche}`}
        right={
          <Btn variant="success" onClick={scan} disabled={scanning}>
            {scanning ? "⟳ Scanning..." : "⚡ Find Brand Matches"}
          </Btn>
        }
      />

      {/* Rate Card Panel — defensible market pricing */}
      <RateCardPanel profile={influencer} />

      {/* Strategy Selector */}
      <div style={{ display: "flex", gap: 3, marginBottom: 16, padding: 3, borderRadius: T.radius, background: T.surface, border: `1px solid ${T.border}`, overflowX: "auto" }}>
        {[
          { id: "direct", label: "Direct Outreach", sub: "Email brands directly" },
          { id: "native", label: "Platform Native", sub: "IG, TikTok, YT marketplaces" },
          { id: "marketplace", label: "3rd Party", sub: "Influencer platforms" },
          { id: "revenue", label: "Revenue Streams", sub: "UGC, merch, courses" },
          { id: "affiliate", label: "Affiliates", sub: "Commission income" },
        ].map(s => (
          <button key={s.id} onClick={() => setStrategy(s.id)} style={{
            flex: 1, padding: "10px 8px", borderRadius: T.radiusSm, border: "none", cursor: "pointer",
            background: strategy === s.id ? T.accentDim : "transparent", color: strategy === s.id ? T.accent : T.textMuted,
            textAlign: "center", transition: "all 0.2s", minWidth: 100,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 9, color: T.textDim, lineHeight: 1.3 }}>{s.sub}</div>
          </button>
        ))}
      </div>

      {/* DIRECT OUTREACH */}
      {strategy === "direct" && (
        <>
          {brands.length === 0 && !scanning ? (
            <Card animate style={{ textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🎯</div>
              <p style={{ color: T.textMuted, fontSize: 13 }}>Hit "Find Brand Matches" to scan for brands in the <strong style={{ color: T.accent }}>{influencer.niche}</strong> niche</p>
            </Card>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {brands.map((brand, i) => {
                const inPipeline = deals.some(d => d.brandName === brand.name && d.influencerId === influencer.id);
                const matchScore = brand.niches.filter(n => n === influencer.niche).length > 0 ? "High" : "Medium";
                return (
                  <Card key={i} hover animate style={{ animationDelay: `${i * 0.03}s`, opacity: inPipeline ? 0.5 : 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: T.white }}>{brand.name}</h4>
                          <Badge color={T.blue}>{brand.industry}</Badge>
                          <Badge color={brand.tier === "Enterprise" ? T.accent : T.amber}>{brand.tier}</Badge>
                          <Badge color={matchScore === "High" ? T.green : T.amber}>{matchScore} Match</Badge>
                        </div>
                        <p style={{ margin: "4px 0 0", fontSize: 11, color: T.textDim }}>{brand.email} · Budget: {brand.budget}</p>
                        <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                          {brand.niches.map(n => (
                            <span key={n} style={{
                              fontSize: 10, padding: "1px 7px", borderRadius: 4,
                              background: n === influencer.niche ? T.greenDim : "rgba(255,255,255,0.03)",
                              color: n === influencer.niche ? T.green : T.textDim,
                              border: `1px solid ${n === influencer.niche ? T.greenBorder : "transparent"}`,
                              fontWeight: 600,
                            }}>{n}</span>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                        {inPipeline ? (
                          <Badge color={T.green}>In Pipeline ✓</Badge>
                        ) : (
                          <>
                            <Btn size="sm" variant="outline" onClick={() => makeDraft(brand)}>✉ Draft Email</Btn>
                            <Btn size="sm" onClick={() => addToPipeline(brand)}>＋ Pipeline</Btn>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Email Draft Modal */}
          {draft && (
            <Modal onClose={() => setDraft(null)}>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: T.white, marginBottom: 16 }}>
                ✉ Outreach Email — {draft.brand.name}
              </h3>
              <div style={{ marginBottom: 10, padding: "7px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                <span style={{ fontSize: 11, color: T.textDim }}>To: </span>
                <span style={{ fontSize: 12, color: T.accent, fontWeight: 600 }}>{draft.brand.email}</span>
              </div>
              <div style={{ marginBottom: 10, padding: "7px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                <span style={{ fontSize: 11, color: T.textDim }}>Subject: </span>
                <span style={{ fontSize: 12, color: T.white, fontWeight: 500 }}>{draft.subject}</span>
              </div>
              <pre style={{
                padding: 16, borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`,
                color: T.text, fontSize: 12, lineHeight: 1.8, whiteSpace: "pre-wrap", fontFamily: T.font,
                maxHeight: 340, overflowY: "auto",
              }}>{draft.body}</pre>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <Btn variant="success" onClick={() => { navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`); notify("Email copied to clipboard!"); }}>
                  📋 Copy Email
                </Btn>
                <Btn onClick={() => { addToPipeline(draft.brand); setDraft(null); }}>＋ Add to Pipeline</Btn>
                <Btn variant="secondary" onClick={() => setDraft(null)}>Close</Btn>
              </div>
            </Modal>
          )}
        </>
      )}

      {/* PLATFORM-NATIVE MARKETPLACES */}
      {strategy === "native" && (
        <div>
          <Card animate style={{ marginBottom: 12, padding: 16, background: T.greenDim, border: `1px solid ${T.greenBorder}` }}>
            <p style={{ fontSize: 13, color: T.green, fontWeight: 600, margin: 0 }}>
              ✦ These are FREE built-in marketplaces from Instagram, TikTok & YouTube. Brands find YOU — sign up for every one your influencer qualifies for.
            </p>
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 10 }}>
            {NATIVE_MARKETPLACES.map((p, i) => (
              <Card key={i} hover animate style={{ animationDelay: `${i * 0.03}s` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: T.white }}>{p.name}</h4>
                  <div style={{ display: "flex", gap: 4 }}>
                    <Badge color={T.blue}>{p.platform}</Badge>
                    <Badge color={T.green}>FREE</Badge>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: T.text, lineHeight: 1.5, marginBottom: 6 }}>{p.desc}</p>
                <p style={{ fontSize: 11, color: T.amber, marginBottom: 8 }}>Requirement: {p.req}</p>
                <Btn size="xs" variant="outline" onClick={() => {
                  onAddDeal({ influencerId: influencer.id, influencerHandle: influencer.handle, brandName: p.name, brandContact: p.url, stage: "outreach", value: 0, notes: `Sign up for ${p.name} — ${p.req}`, type: "Native Marketplace" });
                }}>＋ Track Sign-Up</Btn>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3RD PARTY MARKETPLACES */}
      {strategy === "marketplace" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
          {MARKETPLACES.map((p, i) => (
            <Card key={i} hover animate style={{ animationDelay: `${i * 0.03}s` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: T.white }}>{p.name}</h4>
                <Badge color={T.blue}>{p.type}</Badge>
              </div>
              <p style={{ fontSize: 12, color: T.text, lineHeight: 1.5, marginBottom: 10 }}>{p.desc}</p>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <Badge color={T.textMuted}>{p.url}</Badge>
                <Btn size="xs" variant="outline" onClick={() => {
                  onAddDeal({ influencerId: influencer.id, influencerHandle: influencer.handle, brandName: p.name, brandContact: p.url, stage: "outreach", value: 0, notes: `Registered on ${p.name}`, type: "Marketplace" });
                }}>Track</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* REVENUE STREAMS */}
      {strategy === "revenue" && (
        <div>
          <Card animate style={{ marginBottom: 12, padding: 16, background: T.accentDim, border: `1px solid ${T.accentBorder}` }}>
            <p style={{ fontSize: 13, color: T.accent, fontWeight: 600, margin: 0 }}>
              ✦ Beyond brand deals — these are additional income streams every influencer should explore to diversify revenue
            </p>
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
            {REVENUE_STREAMS.map((r, i) => (
              <Card key={i} hover animate style={{ animationDelay: `${i * 0.03}s` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: T.white }}>{r.name}</h4>
                  <Badge color={r.trend === "Hot" ? T.rose : r.trend === "Growing" ? T.green : T.textMuted}>{r.trend}</Badge>
                </div>
                <p style={{ fontSize: 12, color: T.text, lineHeight: 1.5, marginBottom: 6 }}>{r.desc}</p>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <Badge color={T.green}>{r.rate}</Badge>
                  <Badge color={T.textMuted}>{r.category}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* AFFILIATES */}
      {strategy === "affiliate" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
          {AFFILIATES.map((a, i) => (
            <Card key={i} hover animate style={{ animationDelay: `${i * 0.03}s` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: T.white }}>{a.name}</h4>
                <Badge color={T.green}>{a.commission}</Badge>
              </div>
              <p style={{ fontSize: 12, color: T.text, lineHeight: 1.5, marginBottom: 6 }}>{a.desc}</p>
              <Badge color={T.textMuted}>{a.category}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── BRAND INTEL LOOKUP ───
function BrandLookup({ onAddContact, notify }) {
  const [handle, setHandle] = useState("");
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null);
  const [mode, setMode] = useState("lookup"); // lookup | dm-guide | scraper-tools

  const lookupBrand = async () => {
    if (!handle.trim()) return notify("Enter a brand @ handle", "error");
    setSearching(true);
    setResult(null);
    try {
      const cleanHandle = handle.replace("@", "").trim();
      const prompt = `Search the web for the company/brand with social media handle @${cleanHandle}. Find their partnership email, general email, phone, website, industry, and company size. After searching, respond with ONLY a JSON object (no markdown, no backticks):
{"brand_name":"company name","handle":"@${cleanHandle}","partnership_email":"email or empty string","general_email":"email or empty string","phone":"phone or empty string","website":"url or empty string","industry":"their industry","company_size":"startup or SMB or enterprise","notes":"how they work with influencers"}`;

      let messages = [{ role: "user", content: prompt }];
      let finalText = "";
      let attempts = 0;

      while (attempts < 6) {
        attempts++;
        const res = await fetch(CLAUDE_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1200,
            tools: [{ type: "web_search_20250305", name: "web_search" }],
            messages,
          })
        });
        const data = await res.json();
        if (!data.content) break;

        const textParts = data.content.filter(b => b.type === "text").map(b => b.text).join("\n");
        if (textParts) finalText = textParts;

        const toolUses = data.content.filter(b => b.type === "tool_use");
        if (data.stop_reason === "end_turn" || toolUses.length === 0) break;

        messages.push({ role: "assistant", content: data.content });
        messages.push({ role: "user", content: toolUses.map(tu => ({ type: "tool_result", tool_use_id: tu.id, content: "Results received. Provide the JSON now." })) });
      }

      const jsonMatch = finalText.match(/\{[^{}]*"brand_name"[^{}]*\}/s) || finalText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const cleaned = jsonMatch[0].replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        setResult(parsed);
        notify(`Found info for ${parsed.brand_name || cleanHandle}`);
      } else {
        setResult({ error: true, message: "Couldn't find contact info. Try searching their website directly." });
        notify("Limited results", "neutral");
      }
    } catch (err) {
      console.error("Lookup error:", err);
      setResult({ error: true, message: "Search failed. Check your connection." });
      notify("Lookup failed", "error");
    }
    setSearching(false);
  };

  return (
    <Card animate style={{ marginBottom: 16, border: `1px solid ${T.accentBorder}` }}>
      {/* Mode Tabs */}
      <div style={{ display: "flex", gap: 3, marginBottom: 14 }}>
        {[
          { id: "lookup", label: "🔍 Brand Lookup", desc: "Find any brand's contact info" },
          { id: "dm-guide", label: "💬 DM Strategy", desc: "Safe outreach via DMs" },
          { id: "scraper-tools", label: "🛠 Scraper Tools", desc: "Bulk contact finders" },
        ].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{
            flex: 1, padding: "10px 8px", borderRadius: T.radiusXs, border: "none", cursor: "pointer",
            background: mode === m.id ? T.accentDim : "transparent", color: mode === m.id ? T.accent : T.textMuted,
            textAlign: "center", transition: "all 0.15s", fontSize: 12, fontWeight: 700,
          }}>{m.label}</button>
        ))}
      </div>

      {/* BRAND LOOKUP */}
      {mode === "lookup" && (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <Input value={handle} onChange={setHandle} placeholder="Enter brand @ handle (e.g. nike, gymshark, glossier)" />
            </div>
            <Btn onClick={lookupBrand} disabled={searching} style={{ alignSelf: "flex-end" }}>
              {searching ? <span style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◐</span> Searching...</span> : "🔍 Find Contact"}
            </Btn>
          </div>

          {result && !result.error && (
            <div style={{ padding: 16, borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h4 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: T.white }}>{result.brand_name}</h4>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    <Badge color={T.blue}>{result.industry}</Badge>
                    <Badge color={T.textMuted}>{result.company_size}</Badge>
                    {result.handle && <Badge color={T.accent}>{result.handle}</Badge>}
                  </div>
                </div>
                {(result.partnership_email || result.general_email) && (
                  <Btn size="sm" variant="success" onClick={() => onAddContact(result.brand_name, result.partnership_email || result.general_email)}>
                    ＋ Add to Contacts
                  </Btn>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
                {result.partnership_email && (
                  <div style={{ padding: "8px 12px", borderRadius: T.radiusXs, background: T.greenDim, border: `1px solid ${T.greenBorder}` }}>
                    <div style={{ fontSize: 10, color: T.textDim, fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>Partnership Email</div>
                    <div style={{ fontSize: 13, color: T.green, fontWeight: 600, fontFamily: T.mono, wordBreak: "break-all" }}>{result.partnership_email}</div>
                  </div>
                )}
                {result.general_email && (
                  <div style={{ padding: "8px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                    <div style={{ fontSize: 10, color: T.textDim, fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>General Email</div>
                    <div style={{ fontSize: 13, color: T.white, fontWeight: 600, fontFamily: T.mono, wordBreak: "break-all" }}>{result.general_email}</div>
                  </div>
                )}
                {result.phone && (
                  <div style={{ padding: "8px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                    <div style={{ fontSize: 10, color: T.textDim, fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>Phone</div>
                    <div style={{ fontSize: 13, color: T.white, fontWeight: 600, fontFamily: T.mono }}>{result.phone}</div>
                  </div>
                )}
                {result.website && (
                  <div style={{ padding: "8px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                    <div style={{ fontSize: 10, color: T.textDim, fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>Website</div>
                    <div style={{ fontSize: 13, color: T.accent, fontWeight: 600, wordBreak: "break-all" }}>{result.website}</div>
                  </div>
                )}
              </div>
              {result.notes && <p style={{ margin: "10px 0 0", fontSize: 12, color: T.textMuted, lineHeight: 1.5 }}>{result.notes}</p>}
            </div>
          )}
          {result?.error && <p style={{ fontSize: 12, color: T.red, margin: 0 }}>{result.message}</p>}
        </div>
      )}

      {/* DM STRATEGY GUIDE */}
      {mode === "dm-guide" && (
        <div>
          <div style={{ padding: 14, borderRadius: T.radiusSm, background: "rgba(251,191,36,0.06)", border: `1px solid rgba(251,191,36,0.15)`, marginBottom: 12 }}>
            <p style={{ fontSize: 13, color: T.amber, fontWeight: 600, margin: "0 0 6px" }}>⚠ Important: Cold mass DMs get accounts BANNED</p>
            <p style={{ fontSize: 12, color: T.textMuted, margin: 0, lineHeight: 1.5 }}>
              Instagram prohibits cold outreach via DMs. Instead, use these proven safe strategies that actually convert better:
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
            {[
              { title: "Email First, DM Second", desc: "Send your pitch email first. Then follow the brand on IG, engage with 2-3 posts, and THEN send a short DM: 'Hey! Just sent your partnerships team an email about a collab — would love to connect!' This is warm outreach, not cold spam.", color: T.green, icon: "✉" },
              { title: "Comment Strategy", desc: "Leave genuine, thoughtful comments on brand posts for 1-2 weeks before reaching out. When you finally DM, they recognize your name. Response rates jump 3-5x vs cold outreach.", color: T.blue, icon: "💬" },
              { title: "Story Reply Method", desc: "Reply to brand Stories with relevant comments. This opens a natural DM thread. After a few exchanges, pitch your influencer naturally. Feels organic because it IS organic.", color: T.accent, icon: "📱" },
              { title: "LinkedIn Outreach", desc: "Find the brand's Marketing Manager or Influencer Partnerships lead on LinkedIn. Send a connection request + short note. LinkedIn is expected for business outreach — no ban risk.", color: T.cyan, icon: "🔗" },
              { title: "Use Safe DM Tools", desc: "ManyChat, Inrō, CreatorFlow, and InstantDM are all Meta-approved. They automate DM responses to people who comment on YOUR posts — turning brand engagement into conversations.", color: T.amber, icon: "🤖" },
              { title: "Tag Brands in Content", desc: "Have your influencer create content featuring/mentioning the brand organically. Tag them. Brands monitor their tags — many will reach out to YOU. Zero outreach needed.", color: T.rose, icon: "🏷" },
            ].map((tip, i) => (
              <div key={i} style={{ padding: 14, borderRadius: T.radiusSm, background: `${tip.color}06`, border: `1px solid ${tip.color}15` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <span style={{ fontSize: 16 }}>{tip.icon}</span>
                  <h5 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: T.white }}>{tip.title}</h5>
                </div>
                <p style={{ margin: 0, fontSize: 11, color: T.textMuted, lineHeight: 1.5 }}>{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCRAPER TOOLS */}
      {mode === "scraper-tools" && (
        <div>
          <p style={{ fontSize: 12, color: T.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
            These tools extract brand emails from Instagram profiles in bulk. Build contact lists fast, then import the CSV into your Outreach contacts above.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
            {[
              { name: "IGLeads.io", price: "From $29/mo", desc: "Cloud-based, scrapes IG/TikTok/LinkedIn. No login needed. Exports CSV.", best: "Best overall" },
              { name: "Apify (IG Email Scraper)", price: "From $5/run", desc: "Developer-friendly, pay-per-use. Multiple scraper actors available.", best: "Most affordable" },
              { name: "Scravio", price: "From $39/mo", desc: "6 extraction methods: followers, hashtags, likers, keywords, etc.", best: "Most methods" },
              { name: "Mailerfind", price: "From $39/mo", desc: "No IG login required, built-in cold email sender, Meta Ads integration.", best: "All-in-one" },
              { name: "Hunter.io", price: "Free 25 searches/mo", desc: "Find emails from any company domain. Great for brand websites.", best: "Free tier" },
              { name: "Apollo.io", price: "Free 50 credits/mo", desc: "B2B contact database with emails + phone. Find marketing managers.", best: "B2B contacts" },
            ].map((tool, i) => (
              <div key={i} style={{ padding: 14, borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <h5 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: T.white }}>{tool.name}</h5>
                  <Badge color={T.green}>{tool.best}</Badge>
                </div>
                <p style={{ margin: "0 0 6px", fontSize: 11, color: T.textMuted, lineHeight: 1.4 }}>{tool.desc}</p>
                <Badge color={T.amber}>{tool.price}</Badge>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: T.textDim, marginTop: 10 }}>
            Export as CSV → Import into the Contact List above → Select all → Launch mass email outreach
          </p>
        </div>
      )}
    </Card>
  );
}

// ─── OUTREACH COMMAND CENTER ───
function OutreachTab({ influencer, deals, onAddDeal, onUpdateDeal, notify }) {
  const [contacts, setContacts] = useState([]);
  const [newContact, setNewContact] = useState({ brand: "", email: "", platform: "Email" });
  const [showAdd, setShowAdd] = useState(false);
  const [emailTemplate, setEmailTemplate] = useState("partnership");
  const [customSubject, setCustomSubject] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [sending, setSending] = useState(false);
  const [sentLog, setSentLog] = useState([]);
  const [showImportCSV, setShowImportCSV] = useState(false);
  const csvRef = useRef(null);

  // Load contacts from storage
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("outreach-contacts");
        if (r) setContacts(JSON.parse(r.value));
      } catch {}
      try {
        const r = await window.storage.get("outreach-log");
        if (r) setSentLog(JSON.parse(r.value));
      } catch {}
    })();
  }, []);

  // Save contacts
  useEffect(() => {
    if (contacts.length > 0) {
      try { window.storage.set("outreach-contacts", JSON.stringify(contacts)); } catch {}
    }
  }, [contacts]);

  useEffect(() => {
    if (sentLog.length > 0) {
      try { window.storage.set("outreach-log", JSON.stringify(sentLog)); } catch {}
    }
  }, [sentLog]);

  const rate = influencer ? (influencer.rate || calcRate(influencer.followers, influencer.engagement)) : 0;

  const TEMPLATES = {
    partnership: {
      name: "Partnership Pitch",
      subject: () => `Collaboration Inquiry — @${influencer?.handle} × {brand}`,
      body: () => `Hi {brand} Team,\n\nMy name is ${influencer?.name || influencer?.handle}, and I'm a ${influencer?.niche?.toLowerCase()} content creator on ${influencer?.topPlatform} with ${fmtNum(influencer?.followers)} followers and a ${influencer?.engagement}% engagement rate.\n\nI love what {brand} is building and believe my audience aligns perfectly with your target demographic.\n\nQuick snapshot of what I offer:\n• Sponsored Post — ${fmtMoney(rate)}\n• Story/Reel — ${fmtMoney(Math.round(rate * 0.6))}\n• 3-Post Bundle — ${fmtMoney(Math.round(rate * 2.5))}\n• Monthly Ambassador — ${fmtMoney(Math.round(rate * 4))}/mo\n\nI'd love to share my full media kit and discuss how we can create authentic content together.\n\nBest,\n${influencer?.name || influencer?.handle}\n${influencer?.email || ""}`,
    },
    ugc: {
      name: "UGC Pitch",
      subject: () => `UGC Creator Available — @${influencer?.handle}`,
      body: () => `Hi {brand} Team,\n\nI'm ${influencer?.name || influencer?.handle}, a UGC creator specializing in ${influencer?.niche?.toLowerCase()} content.\n\nI create high-converting video content that brands use for their paid ads, organic social, and website. My content style feels authentic and native to ${influencer?.topPlatform}.\n\nUGC Packages:\n• 1 Video (30s) — ${fmtMoney(Math.round(rate * 0.5))}\n• 3 Videos — ${fmtMoney(Math.round(rate * 1.2))}\n• 5 Videos + Ad Rights — ${fmtMoney(Math.round(rate * 2))}\n\nI can share my portfolio and past UGC work. Would you be open to a quick chat?\n\nBest,\n${influencer?.name || influencer?.handle}`,
    },
    followup: {
      name: "Follow-Up",
      subject: () => `Following Up — @${influencer?.handle} × {brand}`,
      body: () => `Hi {brand} Team,\n\nI wanted to follow up on my previous message about a potential collaboration between @${influencer?.handle} and {brand}.\n\nI've recently ${influencer?.avgViews ? `been averaging ${fmtNum(influencer.avgViews)} views per post` : `grown my engagement to ${influencer?.engagement}%`}, and I think now is a great time for us to work together.\n\nWould love to send over my media kit if you're interested.\n\nBest,\n${influencer?.name || influencer?.handle}`,
    },
    ambassador: {
      name: "Ambassador Pitch",
      subject: () => `Long-Term Ambassador — @${influencer?.handle} × {brand}`,
      body: () => `Hi {brand} Team,\n\nI'm ${influencer?.name || influencer?.handle}, and I'm reaching out about a potential long-term ambassador partnership.\n\nI've been a genuine fan of {brand} and already create content in the ${influencer?.niche?.toLowerCase()} space. With ${fmtNum(influencer?.followers)} engaged followers, I can provide consistent, authentic exposure for your brand.\n\nAmbassador Package:\n• 4 posts/month + stories — ${fmtMoney(Math.round(rate * 4))}/mo\n• 3-month commitment — ${fmtMoney(Math.round(rate * 3.5 * 3))} total\n• 6-month commitment — ${fmtMoney(Math.round(rate * 3 * 6))} total (best value)\n\nIncludes: content exclusivity, ad whitelisting rights, and monthly performance reports.\n\nLet's discuss!\n\nBest,\n${influencer?.name || influencer?.handle}`,
    },
    custom: { name: "Custom Email", subject: () => customSubject, body: () => customBody },
  };

  const currentTemplate = TEMPLATES[emailTemplate];

  const addContact = () => {
    if (!newContact.brand.trim() || !newContact.email.trim()) return notify("Brand name and email required", "error");
    setContacts(p => [...p, { ...newContact, id: uid(), addedAt: new Date().toISOString(), status: "pending" }]);
    setNewContact({ brand: "", email: "", platform: "Email" });
    notify("Contact added");
  };

  const removeContact = (id) => {
    setContacts(p => p.filter(c => c.id !== id));
    setSelectedContacts(p => { const n = new Set(p); n.delete(id); return n; });
  };

  const toggleContact = (id) => {
    setSelectedContacts(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const selectAll = () => {
    if (selectedContacts.size === contacts.length) setSelectedContacts(new Set());
    else setSelectedContacts(new Set(contacts.map(c => c.id)));
  };

  const handleCSVImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.split("\n").filter(l => l.trim());
      const imported = [];
      lines.forEach((line, i) => {
        if (i === 0 && (line.toLowerCase().includes("brand") || line.toLowerCase().includes("email"))) return;
        const parts = line.split(",").map(s => s.trim().replace(/^"|"$/g, ""));
        if (parts.length >= 2 && parts[1].includes("@")) {
          imported.push({ id: uid(), brand: parts[0], email: parts[1], platform: parts[2] || "Email", addedAt: new Date().toISOString(), status: "pending" });
        }
      });
      if (imported.length > 0) {
        setContacts(p => [...p, ...imported]);
        notify(`${imported.length} contacts imported from CSV`);
      } else {
        notify("No valid contacts found — format: brand,email", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Generate mailto links for batch sending
  const generateOutreach = () => {
    if (selectedContacts.size === 0) return notify("Select contacts first", "error");
    if (!influencer) return notify("Select an influencer first", "error");
    setSending(true);

    const selected = contacts.filter(c => selectedContacts.has(c.id));
    const results = selected.map(contact => {
      const subject = currentTemplate.subject().replace(/\{brand\}/g, contact.brand);
      const body = currentTemplate.body().replace(/\{brand\}/g, contact.brand);
      const mailtoLink = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return { contact, subject, body, mailtoLink, sentAt: new Date().toISOString() };
    });

    setSentLog(p => [...results.map(r => ({ brand: r.contact.brand, email: r.contact.email, template: emailTemplate, sentAt: r.sentAt })), ...p]);

    // Update contact statuses
    setContacts(p => p.map(c => selectedContacts.has(c.id) ? { ...c, status: "sent", lastSentAt: new Date().toISOString() } : c));

    // Create pipeline deals for each
    results.forEach(r => {
      const exists = deals.some(d => d.brandName === r.contact.brand && d.influencerId === influencer.id);
      if (!exists) {
        onAddDeal({
          influencerId: influencer.id, influencerHandle: influencer.handle,
          brandName: r.contact.brand, brandContact: r.contact.email,
          stage: "outreach", value: rate, notes: `Outreach sent via ${emailTemplate} template`,
          type: "Direct Outreach",
        });
      } else {
        const existing = deals.find(d => d.brandName === r.contact.brand && d.influencerId === influencer.id);
        if (existing && existing.stage === "prospect") onUpdateDeal(existing.id, { stage: "outreach" });
      }
    });

    // Open mailto links (batch)
    results.forEach((r, i) => {
      setTimeout(() => { window.open(r.mailtoLink, "_blank"); }, i * 800);
    });

    setSelectedContacts(new Set());
    setSending(false);
    notify(`${results.length} email${results.length > 1 ? "s" : ""} opened in your mail client + added to pipeline`);
  };

  const copyAllEmails = () => {
    const selected = contacts.filter(c => selectedContacts.has(c.id));
    if (!selected.length) return notify("Select contacts first", "error");
    const emails = selected.map(c => {
      const subject = currentTemplate.subject().replace(/\{brand\}/g, c.brand);
      const body = currentTemplate.body().replace(/\{brand\}/g, c.brand);
      return `TO: ${c.email}\nSUBJECT: ${subject}\n\n${body}\n\n${"─".repeat(50)}\n`;
    }).join("\n");
    navigator.clipboard.writeText(emails);
    notify(`${selected.length} emails copied to clipboard`);
  };

  if (!influencer) return <EmptyState icon="📨" title="Select a creator" subtitle="Choose an influencer from Profiles to start mass outreach on their behalf." />;

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Outreach Command Center" subtitle={`Mass outreach for @${influencer.handle}`} />

      {/* Top Action Bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 8, marginBottom: 16 }}>
        {[
          { label: "Contacts", value: contacts.length, color: T.accent },
          { label: "Selected", value: selectedContacts.size, color: T.amber },
          { label: "Sent", value: contacts.filter(c => c.status === "sent").length, color: T.green },
          { label: "Pending", value: contacts.filter(c => c.status === "pending").length, color: T.blue },
        ].map((s, i) => (
          <Card key={i} style={{ textAlign: "center", padding: 14 }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color, fontFamily: T.mono }}>{s.value}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Brand Intel Lookup */}
      <BrandLookup onAddContact={(brand, email) => {
        if (contacts.some(c => c.email === email)) return notify("Contact already exists", "error");
        setContacts(p => [...p, { id: uid(), brand, email, platform: "Email", addedAt: new Date().toISOString(), status: "pending" }]);
        notify(`${brand} added to contacts`);
      }} notify={notify} />

      {/* Deal Terms Builder — copy-paste money-up-front clauses */}
      <DealTermsPanel notify={notify} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
        {/* Left: Contact List */}
        <Card animate style={{ minHeight: 300 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 6 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: T.white, margin: 0 }}>📋 Contact List</h3>
            <div style={{ display: "flex", gap: 4 }}>
              <input ref={csvRef} type="file" accept=".csv,.txt" onChange={handleCSVImport} style={{ display: "none" }} />
              <Btn size="xs" variant="secondary" onClick={() => csvRef.current?.click()}>↑ Import CSV</Btn>
              <Btn size="xs" variant="outline" onClick={() => setShowAdd(!showAdd)}>＋ Add</Btn>
            </div>
          </div>

          {showAdd && (
            <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
              <Input value={newContact.brand} onChange={v => setNewContact(p => ({...p, brand: v}))} placeholder="Brand name" style={{ flex: 1, minWidth: 100 }} />
              <Input value={newContact.email} onChange={v => setNewContact(p => ({...p, email: v}))} placeholder="email@brand.com" style={{ flex: 1, minWidth: 140 }} />
              <Btn size="sm" variant="success" onClick={addContact}>＋</Btn>
            </div>
          )}

          {/* Import from Deal Finder */}
          {contacts.length === 0 && (
            <div style={{ marginBottom: 10 }}>
              <Btn size="sm" variant="secondary" onClick={() => {
                const imported = BRAND_DATABASE.filter(b => b.niches.includes(influencer.niche)).map(b => ({
                  id: uid(), brand: b.name, email: b.email, platform: "Email", addedAt: new Date().toISOString(), status: "pending"
                }));
                setContacts(imported);
                notify(`${imported.length} matching brands auto-imported`);
              }}>⚡ Auto-Import Matching Brands</Btn>
            </div>
          )}

          {contacts.length > 0 && (
            <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Btn size="xs" variant="ghost" onClick={selectAll}>
                {selectedContacts.size === contacts.length ? "Deselect All" : "Select All"}
              </Btn>
              <span style={{ fontSize: 10, color: T.textDim }}>{selectedContacts.size} of {contacts.length} selected</span>
            </div>
          )}

          <div style={{ maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {contacts.map(c => (
              <div key={c.id} onClick={() => toggleContact(c.id)} style={{
                display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                borderRadius: T.radiusXs, cursor: "pointer", transition: "all 0.15s",
                background: selectedContacts.has(c.id) ? T.accentDim : "transparent",
                border: `1px solid ${selectedContacts.has(c.id) ? T.accentBorder : "transparent"}`,
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                  border: `2px solid ${selectedContacts.has(c.id) ? T.accent : T.textDim}`,
                  background: selectedContacts.has(c.id) ? T.accent : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, color: "#fff", fontWeight: 700, transition: "all 0.15s",
                }}>
                  {selectedContacts.has(c.id) && "✓"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: T.white }}>{c.brand}</div>
                  <div style={{ fontSize: 10, color: T.textDim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.email}</div>
                </div>
                <Badge color={c.status === "sent" ? T.green : T.textDim} style={{ fontSize: 9 }}>
                  {c.status === "sent" ? "Sent" : "Ready"}
                </Badge>
                <Btn variant="ghost" size="xs" onClick={e => { e.stopPropagation(); removeContact(c.id); }} style={{ padding: "2px 4px" }}>✕</Btn>
              </div>
            ))}
            {contacts.length === 0 && (
              <p style={{ fontSize: 12, color: T.textDim, textAlign: "center", padding: 20 }}>
                Add contacts manually, import a CSV, or auto-import matching brands
              </p>
            )}
          </div>
        </Card>

        {/* Right: Email Template */}
        <Card animate style={{ animationDelay: "0.05s" }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: T.white, margin: "0 0 12px" }}>✉ Email Template</h3>
          
          <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
            {Object.entries(TEMPLATES).map(([key, tmpl]) => (
              <button key={key} onClick={() => setEmailTemplate(key)} style={{
                padding: "6px 12px", borderRadius: T.radiusXs, border: "none", cursor: "pointer",
                fontSize: 11, fontWeight: 600, transition: "all 0.15s",
                background: emailTemplate === key ? T.accentDim : T.surface,
                color: emailTemplate === key ? T.accent : T.textMuted,
              }}>{tmpl.name}</button>
            ))}
          </div>

          {emailTemplate === "custom" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Input label="Subject" value={customSubject} onChange={setCustomSubject} placeholder="Your subject line..." />
              <Input label="Body" value={customBody} onChange={setCustomBody} placeholder="Your email body... Use {brand} as placeholder" multiline style={{ minHeight: 180 }} />
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 8, padding: "8px 12px", borderRadius: T.radiusXs, background: T.surface }}>
                <span style={{ fontSize: 10, color: T.textDim }}>Subject: </span>
                <span style={{ fontSize: 12, color: T.white, fontWeight: 500 }}>{currentTemplate.subject().replace(/\{brand\}/g, "BrandName")}</span>
              </div>
              <pre style={{
                padding: 14, borderRadius: T.radiusSm, background: T.surface, border: `1px solid ${T.border}`,
                color: T.text, fontSize: 11, lineHeight: 1.7, whiteSpace: "pre-wrap", fontFamily: T.font,
                maxHeight: 280, overflowY: "auto", margin: 0,
              }}>{currentTemplate.body().replace(/\{brand\}/g, "BrandName")}</pre>
            </>
          )}
        </Card>
      </div>

      {/* Action Buttons */}
      <Card animate style={{ border: `1px solid ${T.accentBorder}`, animationDelay: "0.1s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: T.white, margin: "0 0 4px" }}>🚀 Launch Outreach</h3>
            <p style={{ fontSize: 12, color: T.textMuted, margin: 0 }}>
              {selectedContacts.size > 0
                ? `${selectedContacts.size} contact${selectedContacts.size > 1 ? "s" : ""} selected · Each opens as a new email in your mail client with the template pre-filled`
                : "Select contacts from your list, pick a template, then launch"
              }
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="secondary" onClick={copyAllEmails} disabled={selectedContacts.size === 0}>
              📋 Copy All Emails
            </Btn>
            <Btn variant="success" onClick={generateOutreach} disabled={selectedContacts.size === 0 || sending}>
              {sending ? "⟳ Sending..." : `🚀 Send ${selectedContacts.size} Email${selectedContacts.size !== 1 ? "s" : ""}`}
            </Btn>
          </div>
        </div>
      </Card>

      {/* Send Log */}
      {sentLog.length > 0 && (
        <Card animate style={{ marginTop: 14, animationDelay: "0.15s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: T.white, margin: 0 }}>📊 Outreach Log</h3>
            <Btn size="xs" variant="ghost" onClick={() => { setSentLog([]); try { window.storage.delete("outreach-log"); } catch {} }}>Clear Log</Btn>
          </div>
          <div style={{ maxHeight: 200, overflowY: "auto" }}>
            {sentLog.slice(0, 20).map((log, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${T.border}`, fontSize: 11 }}>
                <span style={{ color: T.white, fontWeight: 500 }}>{log.brand}</span>
                <span style={{ color: T.textDim }}>{log.email}</span>
                <Badge color={T.green} style={{ fontSize: 9 }}>{log.template}</Badge>
                <span style={{ color: T.textDim, fontFamily: T.mono, fontSize: 10 }}>{fmtDate(log.sentAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── PIPELINE TAB ───
function PipelineTab({ influencers, deals, onUpdateDeal, onRemoveDeal, notify }) {
  const [view, setView] = useState("kanban");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);

  const filtered = filter === "all" ? deals : deals.filter(d => d.influencerId === filter);
  const totalValue = filtered.filter(d => !["lost","completed"].includes(d.stage)).reduce((s, d) => s + (d.value || 0), 0);
  const won = filtered.filter(d => d.stage === "completed");
  const active = filtered.filter(d => !["completed","lost"].includes(d.stage));
  const lost = filtered.filter(d => d.stage === "lost");
  const winRate = won.length + lost.length > 0 ? Math.round((won.length / (won.length + lost.length)) * 100) : 0;

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Sales Pipeline" subtitle={`${filtered.length} deal${filtered.length !== 1 ? "s" : ""} tracked`}
        right={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {influencers.length > 0 && (
              <Select value={filter} onChange={setFilter} options={[{ value: "all", label: "All Creators" }, ...influencers.map(i => ({ value: i.id, label: `@${i.handle}` }))]} />
            )}
            <Btn variant="secondary" size="sm" onClick={() => setView(v => v === "kanban" ? "list" : "kanban")}>
              {view === "kanban" ? "☰ List" : "▦ Kanban"}
            </Btn>
          </div>
        }
      />

      {/* Pipeline Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: 10, marginBottom: 12 }}>
        {[
          { label: "Pipeline Value", value: fmtMoney(totalValue), color: T.accent },
          { label: "Total Earned", value: fmtMoney(won.reduce((s, d) => s + (d.value || 0), 0)), color: T.green },
          { label: "Active Deals", value: active.length, color: T.amber },
          { label: "Won", value: won.length, color: T.green },
          { label: "Lost", value: lost.length, color: T.red },
          { label: "Win Rate", value: `${winRate}%`, color: T.blue },
        ].map((s, i) => (
          <Card key={i} animate style={{ textAlign: "center", padding: 16, animationDelay: `${i * 0.04}s` }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: s.color, fontFamily: T.mono, letterSpacing: "-0.03em" }}>{s.value}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 4 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Follow-Up Alerts */}
      {(() => {
        const stale = filtered.filter(d => {
          if (["completed","lost"].includes(d.stage)) return false;
          const last = d.history?.[d.history.length - 1]?.date;
          if (!last) return false;
          const days = Math.floor((Date.now() - new Date(last).getTime()) / 86400000);
          return days >= 3;
        });
        if (stale.length === 0) return null;
        return (
          <Card animate style={{ marginBottom: 14, border: `1px solid rgba(251,191,36,0.2)`, padding: 14, background: "rgba(251,191,36,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 16 }}>🔔</span>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: T.amber }}>Follow-Up Needed ({stale.length})</h4>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {stale.slice(0, 5).map(d => {
                const days = Math.floor((Date.now() - new Date(d.history[d.history.length - 1].date).getTime()) / 86400000);
                const stage = STAGES.find(s => s.id === d.stage);
                return (
                  <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", borderRadius: T.radiusXs, background: T.surface }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 12 }}>{stage?.icon}</span>
                      <div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: T.white }}>{d.brandName}</span>
                        <span style={{ fontSize: 11, color: T.textDim, marginLeft: 6 }}>@{d.influencerHandle}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge color={days >= 7 ? T.red : T.amber}>{days}d ago</Badge>
                      <Btn size="xs" variant="outline" onClick={() => {
                        const email = d.brandContact;
                        const subject = `Following Up — @${d.influencerHandle} × ${d.brandName}`;
                        const body = `Hi ${d.brandName} team,\n\nJust following up on our previous outreach about a collaboration with @${d.influencerHandle}. Would love to connect if you're interested.\n\nBest regards`;
                        window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
                      }}>Follow Up</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })()}

      {filtered.length === 0 ? (
        <EmptyState icon="📊" title="Pipeline is empty" subtitle="Use the Deal Finder to discover brand matches and add them to your sales pipeline." />
      ) : view === "kanban" ? (
        /* KANBAN VIEW */
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 20 }}>
          {STAGES.filter(s => s.id !== "lost").map(stage => {
            const stageDeals = filtered.filter(d => d.stage === stage.id);
            return (
              <div key={stage.id} style={{ minWidth: 230, flex: "1 0 230px" }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", marginBottom: 8,
                  borderRadius: T.radiusXs, background: `${stage.color}0c`, border: `1px solid ${stage.color}1a`,
                }}>
                  <span style={{ fontSize: 13 }}>{stage.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: stage.color }}>{stage.label}</span>
                  <span style={{ marginLeft: "auto", fontSize: 11, fontFamily: T.mono, color: T.textDim }}>{stageDeals.length}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {stageDeals.map(deal => {
                    const nextIdx = STAGES.findIndex(s => s.id === deal.stage) + 1;
                    const next = STAGES[nextIdx];
                    return (
                      <Card key={deal.id} hover style={{ padding: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <h5 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: T.white }}>{deal.brandName}</h5>
                          <span style={{ fontSize: 13, fontWeight: 800, color: T.green, fontFamily: T.mono }}>{fmtMoney(deal.value)}</span>
                        </div>
                        <div style={{ fontSize: 11, color: T.textDim, marginBottom: 6 }}>@{deal.influencerHandle} · {deal.type || "Sponsored"}</div>
                        {deal.notes && <p style={{ fontSize: 10, color: T.textMuted, lineHeight: 1.4, marginBottom: 8 }}>{deal.notes}</p>}
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {next && next.id !== "lost" && (
                            <Btn size="xs" onClick={() => onUpdateDeal(deal.id, { stage: next.id })}>→ {next.label}</Btn>
                          )}
                          <Btn size="xs" variant="ghost" onClick={() => setEditing({ ...deal })}>✎</Btn>
                          <Btn size="xs" variant="ghost" onClick={() => onUpdateDeal(deal.id, { stage: "lost" })} title="Mark as Lost">✕</Btn>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filtered.map(deal => {
            const stage = STAGES.find(s => s.id === deal.stage);
            return (
              <Card key={deal.id} hover style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span style={{ fontSize: 14, width: 22, textAlign: "center" }}>{stage.icon}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.white }}>{deal.brandName}</div>
                      <div style={{ fontSize: 11, color: T.textDim }}>@{deal.influencerHandle} · {deal.type || "Sponsored"} · {fmtDate(deal.createdAt)}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: T.green, fontFamily: T.mono }}>{fmtMoney(deal.value)}</span>
                    <select value={deal.stage} onChange={e => onUpdateDeal(deal.id, { stage: e.target.value })} style={{
                      padding: "4px 8px", borderRadius: T.radiusXs, fontSize: 11, fontWeight: 700,
                      background: `${stage.color}12`, border: `1px solid ${stage.color}25`, color: stage.color,
                    }}>
                      {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                    <Btn variant="ghost" size="xs" onClick={() => setEditing({ ...deal })}>✎</Btn>
                    <Btn variant="ghost" size="xs" onClick={() => onRemoveDeal(deal.id)}>✕</Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <h3 style={{ fontSize: 17, fontWeight: 800, color: T.white, marginBottom: 16 }}>Edit Deal — {editing.brandName}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Deal Value ($)" type="number" value={String(editing.value || "")} onChange={v => setEditing(d => ({ ...d, value: parseInt(v) || 0 }))} />
            <Select label="Stage" value={editing.stage} onChange={v => setEditing(d => ({ ...d, stage: v }))} options={STAGES.map(s => ({ value: s.id, label: `${s.icon} ${s.label}` }))} />
            <Select label="Deal Type" value={editing.type || "Sponsored Content"} onChange={v => setEditing(d => ({ ...d, type: v }))} options={["Sponsored Content", "Ambassador", "Affiliate", "UGC", "Event", "Marketplace", "Other"]} />
            <Input label="Brand Contact" value={editing.brandContact || ""} onChange={v => setEditing(d => ({ ...d, brandContact: v }))} placeholder="email@brand.com" />
            <Input label="Notes" value={editing.notes || ""} onChange={v => setEditing(d => ({ ...d, notes: v }))} multiline />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
            <Btn variant="success" onClick={() => { onUpdateDeal(editing.id, { value: editing.value, stage: editing.stage, type: editing.type, notes: editing.notes, brandContact: editing.brandContact }); setEditing(null); notify("Deal updated"); }}>
              ✓ Save Changes
            </Btn>
            <Btn variant="danger" onClick={() => { onRemoveDeal(editing.id); setEditing(null); }}>Delete Deal</Btn>
            <Btn variant="secondary" onClick={() => setEditing(null)}>Cancel</Btn>
          </div>
          {editing.history && editing.history.length > 0 && (
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${T.border}` }}>
              <h4 style={{ fontSize: 11, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Stage History</h4>
              {editing.history.map((h, i) => {
                const s = STAGES.find(st => st.id === h.stage);
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0" }}>
                    <span style={{ fontSize: 12 }}>{s?.icon}</span>
                    <span style={{ fontSize: 12, color: s?.color, fontWeight: 600 }}>{s?.label}</span>
                    <span style={{ fontSize: 10, color: T.textDim, fontFamily: T.mono }}>{fmtDate(h.date)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// RATE CARD CALCULATOR + PANEL
// Real 2026 market math — defensible pricing for every deliverable.
// ═══════════════════════════════════════════════════════════
function roundTo(n, step) { return Math.round(n / step) * step; }

function calculateRateCard(profile) {
  const followers = Number(profile.followers) || 0;
  const engagementPct = Number(profile.engagement) || 0;
  const avgViews = Number(profile.avgViews) || 0;

  // Base: ~$18 per 1K followers at industry-median engagement (2.5%).
  const engagementMultiplier = Math.max(0.5, Math.min(3, (engagementPct || 2.5) / 2.5));

  // View-based floor: $15 per 1K views
  const viewBasedFloor = (avgViews / 1000) * 15;

  // Follower-based floor: $18/1K × engagement multiplier
  const followerBasedFloor = (followers / 1000) * 18 * engagementMultiplier;

  // Single reel = max of the two floors, $500 minimum, rounded to $50
  const singleReel = Math.max(500, roundTo(Math.max(viewBasedFloor, followerBasedFloor), 50));

  return {
    singleReel,
    reelPlusStories: roundTo(singleReel * 1.5, 50),
    reelStoriesPost: roundTo(singleReel * 1.85, 50),
    multiReelPackage: roundTo(singleReel * 2.7, 50),
    ugcSingle: roundTo(singleReel * 0.45, 25),
    ugcPack3: roundTo(singleReel * 1.1, 50),
    ugcPack5: roundTo(singleReel * 1.7, 50),
    retainerMonthly: roundTo(singleReel * 2.5, 100),
    retainerQuarterly: roundTo(singleReel * 6.5, 100),
    whitelisting30d: roundTo(singleReel * 0.5, 50),
    whitelisting90d: roundTo(singleReel * 1.2, 50),
    usageRightsPaidAds: roundTo(singleReel * 0.75, 50),
    categoryExclusivity30d: roundTo(singleReel * 0.75, 50),
    categoryExclusivity90d: roundTo(singleReel * 1.75, 50),
    speakingEngagement: Math.max(500, roundTo(followers * 0.02, 100)),
    consultingHourly: 200,
    shoutoutStory: roundTo(singleReel * 0.2, 25),
  };
}

function RateCardPanel({ profile }) {
  const rates = useMemo(() => calculateRateCard(profile), [profile]);
  const [expanded, setExpanded] = useState(true);

  const copyRateCard = () => {
    const text = `RATE CARD — @${profile.handle}
${Number(profile.followers).toLocaleString()} followers · ${profile.engagement || "—"}% engagement

POSTING DELIVERABLES
Single Reel .................. $${rates.singleReel.toLocaleString()}
Reel + 3 Stories ............. $${rates.reelPlusStories.toLocaleString()}
Reel + Stories + Static ...... $${rates.reelStoriesPost.toLocaleString()}
3-Reel Campaign .............. $${rates.multiReelPackage.toLocaleString()}

UGC PACKAGES (brand posts on their channels)
Single UGC Video ............. $${rates.ugcSingle.toLocaleString()}
UGC 3-Pack ................... $${rates.ugcPack3.toLocaleString()}
UGC 5-Pack ................... $${rates.ugcPack5.toLocaleString()}

RETAINERS
Monthly Retainer ............. $${rates.retainerMonthly.toLocaleString()}/mo
Quarterly Retainer ........... $${rates.retainerQuarterly.toLocaleString()} (3mo)

RIGHTS & EXCLUSIVITY ADD-ONS
Whitelisting 30d ............. +$${rates.whitelisting30d.toLocaleString()}
Whitelisting 90d ............. +$${rates.whitelisting90d.toLocaleString()}
Paid Ad Usage (6mo) .......... +$${rates.usageRightsPaidAds.toLocaleString()}
Category Exclusivity 30d ..... +$${rates.categoryExclusivity30d.toLocaleString()}
Category Exclusivity 90d ..... +$${rates.categoryExclusivity90d.toLocaleString()}

OTHER
Speaking / Event ............. $${rates.speakingEngagement.toLocaleString()}/event
Consulting ................... $${rates.consultingHourly}/hr
Story Shoutout ............... $${rates.shoutoutStory.toLocaleString()}`;
    navigator.clipboard.writeText(text);
  };

  const row = (label, price, note) => (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "10px 14px", borderBottom: `1px solid ${T.border}`,
    }}>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ color: T.white, fontSize: 13, fontWeight: 600 }}>{label}</div>
        {note && <div style={{ color: T.textMuted, fontSize: 11, marginTop: 2 }}>{note}</div>}
      </div>
      <div style={{ color: T.green, fontWeight: 800, fontSize: 15, fontFamily: T.mono, marginLeft: 10 }}>
        ${price.toLocaleString()}
      </div>
    </div>
  );

  const miniHeader = (label) => (
    <div style={{
      padding: "8px 14px", background: "rgba(255,255,255,0.02)",
      color: T.textMuted, fontSize: 10, fontWeight: 700,
      letterSpacing: "0.08em", textTransform: "uppercase",
      borderBottom: `1px solid ${T.border}`, borderTop: `1px solid ${T.border}`,
    }}>{label}</div>
  );

  return (
    <Card animate style={{ padding: 0, overflow: "hidden", marginBottom: 16, border: `1px solid ${T.greenBorder}` }}>
      <div style={{
        padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
        background: T.greenDim, borderBottom: `1px solid ${T.border}`, flexWrap: "wrap", gap: 8,
      }}>
        <div>
          <div style={{ color: T.white, fontWeight: 800, fontSize: 14 }}>
            💵 Rate Card — @{profile.handle}
          </div>
          <div style={{ color: T.textMuted, fontSize: 11 }}>
            Based on {Number(profile.followers).toLocaleString()} followers · {profile.engagement || "—"}% engagement · 2026 market rates
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <Btn size="xs" variant="success" onClick={copyRateCard}>⎘ Copy Rate Card</Btn>
          <Btn size="xs" variant="ghost" onClick={() => setExpanded(e => !e)}>{expanded ? "− Hide" : "+ Show"}</Btn>
        </div>
      </div>

      {expanded && (
        <div>
          {miniHeader("POSTING DELIVERABLES")}
          {row("Single Reel", rates.singleReel, "1 reel, 1 week usage")}
          {row("Reel + 3 Stories", rates.reelPlusStories, "bundle — most requested")}
          {row("Reel + Stories + Static", rates.reelStoriesPost, "full content package")}
          {row("3-Reel Campaign", rates.multiReelPackage, "1/week over 3 weeks")}

          {miniHeader("UGC PACKAGES — BRAND POSTS")}
          {row("Single UGC Video", rates.ugcSingle, "no post on creator feed")}
          {row("UGC 3-Pack", rates.ugcPack3, "3 videos, brand uses on their channels")}
          {row("UGC 5-Pack", rates.ugcPack5, "best margin for brand")}

          {miniHeader("RETAINERS")}
          {row("Monthly Retainer", rates.retainerMonthly, "2 reels + ongoing stories")}
          {row("Quarterly Retainer", rates.retainerQuarterly, "best rate — 3 month lock")}

          {miniHeader("RIGHTS & EXCLUSIVITY ADD-ONS")}
          {row("Whitelisting 30d", rates.whitelisting30d, "brand runs as paid ads")}
          {row("Whitelisting 90d", rates.whitelisting90d, "3 months paid usage")}
          {row("Paid Ad Usage", rates.usageRightsPaidAds, "6 months, unlimited")}
          {row("Category Exclusivity 30d", rates.categoryExclusivity30d, "no competitors")}
          {row("Category Exclusivity 90d", rates.categoryExclusivity90d, "locked category 3mo")}

          {miniHeader("OTHER")}
          {row("Speaking / Event", rates.speakingEngagement, "per appearance")}
          {row("Consulting (hourly)", rates.consultingHourly, "flat rate")}
          {row("Story Shoutout", rates.shoutoutStory, "24hr story only")}
        </div>
      )}
    </Card>
  );
}

// ═══════════════════════════════════════════════════════════
// DEAL TERMS LIBRARY + BUILDER
// Copy-paste clauses that lock in money up front.
// Zero affiliate / commission language. This is the core moat.
// ═══════════════════════════════════════════════════════════
const DEAL_TERMS = {
  payment: {
    standard: {
      title: "Standard — 50% Upfront",
      body: `**Payment Terms:** 50% of the total fee is due upon signing this agreement via wire, ACH, or Stripe invoice. Remaining 50% is due within 48 hours of content going live. No content will be produced, posted, or delivered prior to receipt of the 50% deposit.`,
    },
    preferred: {
      title: "Preferred — 100% Upfront",
      body: `**Payment Terms:** 100% of the total fee is due upon signing this agreement via wire, ACH, or Stripe invoice, payable to [Management Entity] prior to any content production. This is our preferred arrangement and guarantees priority scheduling and expedited content approval.`,
    },
    monthly: {
      title: "Retainer — Monthly Advance",
      body: `**Payment Terms:** Monthly retainer fee is due in advance on the 1st of each calendar month. First month's payment is due upon signing to confirm the retainer and begin content planning. Retainer is non-refundable once the month has begun. Minimum 1-month commitment required.`,
    },
    ugc: {
      title: "UGC — Pay on Delivery",
      body: `**Payment Terms:** 50% of the total fee is due upon signing to begin production. Remaining 50% is due upon delivery of all raw video files to Brand via [agreed upload link]. Files will not be released until final payment is received. Turnaround: [X] business days from deposit.`,
    },
  },
  usage: {
    organic: {
      title: "Organic Use Only (Base)",
      body: `**Usage Rights:** Brand receives organic use of the content on its own social channels for a period of 1 year from the post-live date. Paid media/advertising use is NOT included in the base fee and requires the separate paid ad rights add-on outlined below.`,
    },
    paidAds: {
      title: "Paid Ad Usage — 6 Month License",
      body: `**Paid Ad Usage:** For an additional fee of $[AMOUNT], Brand may use the delivered content in paid advertising across Meta, TikTok, YouTube, and connected TV for a period of 6 months from the content live date. Usage extension beyond 6 months requires a new license fee at current rates.`,
    },
    whitelisting: {
      title: "Whitelisting (Spark Ads / Branded Content)",
      body: `**Whitelisting:** Creator agrees to grant Brand access to run the agreed content as paid advertisements from Creator's own handle (via Meta Branded Content / TikTok Spark Ads) for a period of [30/60/90] days. Whitelisting fee of $[AMOUNT] is due alongside the base fee. Creator retains final approval on boosted targeting and budget caps.`,
    },
    perpetual: {
      title: "Perpetual Usage (Premium)",
      body: `**Perpetual Usage:** For an additional fee of 150% of the base content fee, Brand receives perpetual, worldwide rights to use the content across all owned channels, paid media, and third-party licensed placements. Creator retains moral rights and right to continued display on own channels.`,
    },
  },
  exclusivity: {
    none: {
      title: "No Exclusivity (Base)",
      body: `**Exclusivity:** No category exclusivity is included in the base fee. Creator may work with competing brands in the same vertical, subject to a 14-day minimum spacing between post dates.`,
    },
    light: {
      title: "30-Day Category Exclusivity",
      body: `**Exclusivity:** For an additional fee of 75% of the base content fee, Creator agrees not to accept or post paid content from any direct competitor within [CATEGORY] for a period of 30 days from the live date of Brand's content. Direct competitors shall be defined as [LIST].`,
    },
    heavy: {
      title: "90-Day Category Exclusivity",
      body: `**Exclusivity:** For an additional fee of 175% of the base content fee, Creator agrees not to accept or post paid content from any direct competitor within [CATEGORY] for a period of 90 days from the live date of Brand's content.`,
    },
  },
  approvals: {
    standard: {
      title: "Standard Approvals (2 Rounds)",
      body: `**Approvals:** Brand receives 2 rounds of revision on concept and 1 round of revision on final edit. Additional revision rounds beyond this scope are billed at $150/round. Creator retains final approval on creative direction to ensure authenticity. Brand must provide revision notes within 48 hours of receiving each deliverable to maintain agreed timeline.`,
    },
  },
  cancellation: {
    standard: {
      title: "Kill Fee / Cancellation",
      body: `**Cancellation:** If Brand cancels after signing but prior to content production kickoff, Creator retains 50% of the total fee as a kill fee. If Brand cancels after production has begun, Creator retains 100% of the total fee. Cancellations must be submitted in writing. Creator reserves the right to cancel with full deposit refund only in cases of force majeure or documented brand safety concerns.`,
    },
  },
  standards: {
    fraudFree: {
      title: "No Affiliate / No Commission Language",
      body: `**Compensation Structure:** This agreement is a flat-fee content license. Compensation is not tied to sales, conversions, clicks, downloads, or any performance metric. Any performance bonus offered by Brand is in addition to, and does not replace, the guaranteed base fee defined in this agreement.`,
    },
    codeLinkTransparency: {
      title: "Promo Codes & Tracking Links",
      body: `**Promo Codes & Links:** Brand may provide Creator with a unique promo code or tracked link to include in content. Code/link performance does not affect Creator's base fee. Any commission earned via code/link is separate from and in addition to the flat fee specified herein.`,
    },
  },
};

function DealTermsPanel({ notify }) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState({
    payment: "standard",
    usage: "organic",
    exclusivity: "none",
    approvals: "standard",
    cancellation: "standard",
    standards: "fraudFree",
  });

  const assembled = Object.entries(selected)
    .map(([cat, key]) => DEAL_TERMS[cat]?.[key]?.body)
    .filter(Boolean)
    .join("\n\n");

  const copyAll = () => {
    navigator.clipboard.writeText(assembled);
    notify && notify("Deal terms copied to clipboard");
  };

  return (
    <Card animate style={{ padding: 0, overflow: "hidden", marginBottom: 16, border: `1px solid ${T.accentBorder}` }}>
      <div style={{
        padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
        background: T.accentDim, borderBottom: expanded ? `1px solid ${T.border}` : "none", flexWrap: "wrap", gap: 8,
      }}>
        <div>
          <div style={{ color: T.white, fontWeight: 800, fontSize: 14 }}>📜 Deal Terms Builder</div>
          <div style={{ color: T.textMuted, fontSize: 11 }}>Money-up-front clauses · copy into any proposal or contract</div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {expanded && <Btn size="xs" variant="primary" onClick={copyAll}>⎘ Copy Terms</Btn>}
          <Btn size="xs" variant="ghost" onClick={() => setExpanded(e => !e)}>{expanded ? "− Hide" : "+ Show"}</Btn>
        </div>
      </div>

      {expanded && (
        <div style={{ padding: 16 }}>
          {Object.entries(DEAL_TERMS).map(([category, options]) => (
            <div key={category} style={{ marginBottom: 14 }}>
              <div style={{
                color: T.textMuted, fontSize: 10, fontWeight: 700,
                letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6,
              }}>{category}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {Object.entries(options).map(([key, opt]) => (
                  <button key={key} onClick={() => setSelected(s => ({ ...s, [category]: key }))}
                    style={{
                      padding: "6px 10px",
                      borderRadius: T.radiusXs,
                      border: `1px solid ${selected[category] === key ? T.accent : T.border}`,
                      background: selected[category] === key ? T.accentDim : "transparent",
                      color: selected[category] === key ? T.white : T.textMuted,
                      fontSize: 11, fontWeight: 600, cursor: "pointer",
                      fontFamily: T.font,
                    }}>
                    {opt.title}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div style={{
            marginTop: 16, padding: 14,
            background: "rgba(255,255,255,0.03)", borderRadius: T.radiusXs,
            border: `1px solid ${T.border}`,
            fontSize: 12, color: T.text, lineHeight: 1.6,
            whiteSpace: "pre-wrap", fontFamily: T.mono,
            maxHeight: 320, overflow: "auto",
          }}>
            {assembled || "Select clauses above to assemble your terms."}
          </div>
        </div>
      )}
    </Card>
  );
}

// ═══════════════════════════════════════════════════════════
// CAMPAIGN MODE
// Focused sprint view: pick one creator, see only THEIR deals,
// follow-up alerts, earned MTD against a $5K goal.
// ═══════════════════════════════════════════════════════════
function CampaignTab({ influencers, deals, onUpdateDeal, selectedId, onSelect, notify }) {
  const [goalInput, setGoalInput] = useState(5000);
  const [activeId, setActiveId] = useState(selectedId || influencers[0]?.id);

  useEffect(() => {
    if (!activeId && influencers[0]?.id) setActiveId(influencers[0].id);
  }, [influencers, activeId]);

  // Load saved goal
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("campaign-goal");
        if (r) setGoalInput(parseInt(r.value) || 5000);
      } catch {}
    })();
  }, []);

  const saveGoal = (v) => {
    setGoalInput(v);
    try { window.storage.set("campaign-goal", String(v)); } catch {}
  };

  if (!influencers.length) {
    return <EmptyState icon="🎯" title="No creators yet" subtitle="Add an influencer in Profiles to start running a campaign." />;
  }

  const active = influencers.find(i => i.id === activeId) || influencers[0];
  const theirDeals = deals.filter(d => d.influencerId === active.id || d.influencerHandle === active.handle);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Treat "active", "completed" as won (closed) deals for MTD earned
  const closedStages = ["active", "completed"];
  const openStages = ["prospect", "outreach", "response", "negotiation", "contract"];

  const mtdEarned = theirDeals
    .filter(d => closedStages.includes(d.stage) && new Date(d.createdAt) >= monthStart)
    .reduce((s, d) => s + (Number(d.value) || 0), 0);

  const mtdPotential = theirDeals
    .filter(d => openStages.includes(d.stage))
    .reduce((s, d) => s + (Number(d.value) || 0), 0);

  const inPlay = theirDeals.filter(d => openStages.includes(d.stage)).length;
  const won = theirDeals.filter(d => closedStages.includes(d.stage) && new Date(d.createdAt) >= monthStart).length;

  // Stale = no stage change in 3+ days
  const staleDeals = theirDeals.filter(d => {
    if (!openStages.includes(d.stage)) return false;
    const lastEvent = d.history?.length
      ? new Date(d.history[d.history.length - 1].date)
      : new Date(d.createdAt);
    const daysStale = (now - lastEvent) / (1000 * 60 * 60 * 24);
    return daysStale >= 3;
  });

  const MONTHLY_GOAL = goalInput;
  const goalPct = Math.min(100, (mtdEarned / MONTHLY_GOAL) * 100);

  const STAGE_MAP = STAGES.reduce((a, s) => { a[s.id] = s; return a; }, {});

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader title="Campaign Mode" subtitle="Focused sprint — one creator, one goal, one view" />

      {/* Creator selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {influencers.map(i => (
          <button key={i.id} onClick={() => { setActiveId(i.id); onSelect && onSelect(i.id); }}
            style={{
              padding: "8px 14px",
              borderRadius: T.radiusSm,
              border: `1px solid ${activeId === i.id ? T.accent : T.border}`,
              background: activeId === i.id ? T.accentDim : T.surface,
              color: activeId === i.id ? T.white : T.textMuted,
              fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: T.font,
              transition: "all 0.2s ease",
            }}>
            @{i.handle}
          </button>
        ))}
      </div>

      {/* Goal bar */}
      <Card animate style={{ padding: 18, marginBottom: 16, border: `1px solid ${T.accentBorder}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ color: T.white, fontSize: 14, fontWeight: 800 }}>
              This Month — @{active.handle}
            </div>
            <div style={{ color: T.textMuted, fontSize: 11, marginTop: 2 }}>
              Min floor $500/deal · Target $1,000+/deal
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{
              color: mtdEarned >= MONTHLY_GOAL ? T.green : T.white,
              fontSize: 26, fontWeight: 900,
              fontFamily: T.mono,
              letterSpacing: "-0.02em",
            }}>
              ${mtdEarned.toLocaleString()}
            </div>
            <div style={{ color: T.textDim, fontSize: 10, fontFamily: T.mono }}>
              + ${mtdPotential.toLocaleString()} in play
            </div>
          </div>
        </div>

        <div style={{ height: 10, background: "rgba(255,255,255,0.05)", borderRadius: 5, overflow: "hidden", marginBottom: 10 }}>
          <div style={{
            height: "100%", width: `${goalPct}%`,
            background: mtdEarned >= MONTHLY_GOAL
              ? `linear-gradient(90deg, ${T.green}, #10b981)`
              : `linear-gradient(90deg, ${T.accent}, #ec4899)`,
            transition: "width 0.5s cubic-bezier(0.16,1,0.3,1)",
          }} />
        </div>

        <div style={{ display: "flex", gap: 20, fontSize: 11, color: T.textMuted, alignItems: "center", flexWrap: "wrap" }}>
          <div><strong style={{ color: T.white, fontFamily: T.mono }}>{inPlay}</strong> in play</div>
          <div><strong style={{ color: T.green, fontFamily: T.mono }}>{won}</strong> won this month</div>
          <div><strong style={{ color: staleDeals.length ? T.amber : T.white, fontFamily: T.mono }}>{staleDeals.length}</strong> need follow-up</div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
            <label style={{ fontSize: 10, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>Goal $</label>
            <input type="number" value={goalInput} onChange={e => saveGoal(parseInt(e.target.value) || 0)}
              style={{
                width: 90, padding: "5px 8px", borderRadius: T.radiusXs,
                background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`,
                color: T.white, fontSize: 12, fontFamily: T.mono, textAlign: "right", outline: "none",
              }} />
          </div>
        </div>
      </Card>

      {/* Stale / follow-up list */}
      {staleDeals.length > 0 && (
        <Card animate style={{
          padding: 16, marginBottom: 16,
          border: `1px solid ${T.amberDim}`,
          background: "rgba(251,191,36,0.04)",
        }}>
          <div style={{ color: T.amber, fontWeight: 800, fontSize: 13, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
            ⏰ {staleDeals.length} deal{staleDeals.length > 1 ? "s" : ""} need follow-up
          </div>
          {staleDeals.map(d => {
            const lastEvent = d.history?.length ? new Date(d.history[d.history.length - 1].date) : new Date(d.createdAt);
            const days = Math.floor((now - lastEvent) / (1000 * 60 * 60 * 24));
            const stage = STAGE_MAP[d.stage];
            const nextIdx = STAGES.findIndex(s => s.id === d.stage) + 1;
            const next = STAGES[nextIdx];
            return (
              <div key={d.id} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "10px 0", borderTop: `1px solid ${T.border}`, gap: 10, flexWrap: "wrap",
              }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ color: T.white, fontSize: 13, fontWeight: 700 }}>{d.brandName}</div>
                  <div style={{ color: T.textMuted, fontSize: 11 }}>
                    <span style={{ color: stage?.color }}>{stage?.icon} {stage?.label}</span> · {fmtMoney(d.value)} · {days}d stale
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  {next && next.id !== "lost" && (
                    <Btn size="xs" variant="primary" onClick={() => { onUpdateDeal(d.id, { stage: next.id }); notify && notify(`Bumped → ${next.label}`); }}>
                      → {next.label}
                    </Btn>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Pipeline summary for this creator */}
      <div style={{ color: T.white, fontWeight: 800, fontSize: 14, marginBottom: 10 }}>
        @{active.handle}'s pipeline
      </div>
      {theirDeals.length === 0 ? (
        <EmptyState icon="📭" title="No deals yet" subtitle="Head to Deal Finder or Outreach to add your first target for this creator." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {theirDeals.map(d => {
            const stage = STAGE_MAP[d.stage];
            return (
              <Card key={d.id} hover style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <span style={{ fontSize: 14, width: 22, textAlign: "center" }}>{stage?.icon}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.white }}>{d.brandName}</div>
                      <div style={{ fontSize: 11, color: T.textDim }}>
                        {d.type || "Sponsored"} · added {fmtDate(d.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: T.green, fontFamily: T.mono }}>{fmtMoney(d.value)}</span>
                    <select value={d.stage} onChange={e => onUpdateDeal(d.id, { stage: e.target.value })} style={{
                      padding: "4px 8px", borderRadius: T.radiusXs, fontSize: 11, fontWeight: 700,
                      background: `${stage?.color}12`, border: `1px solid ${stage?.color}25`, color: stage?.color,
                      fontFamily: T.font, cursor: "pointer",
                    }}>
                      {STAGES.map(s => <option key={s.id} value={s.id} style={{ background: T.bg }}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// OUTREACH QUEUE — The money-making machine
// Pre-seeded with 20 brands tiered by fit from RADI-CAMPAIGN-1.md.
// For each brand: personalized pitch, target deliverable, target price.
// Click "📧 Open in Gmail" to launch a pre-filled compose window.
// Click "Mark Sent" to log to pipeline automatically.
// ═══════════════════════════════════════════════════════════

// Built from RADI-CAMPAIGN-1.md Tier A/B/C targets + the 3 pitch templates.
// Each entry includes email addresses to try, the right template (A/B/C),
// target deliverable, target price, and the specific pitch-angle hook.
const OUTREACH_BRANDS = [
  // TIER A — MENA native, highest close rate, premium pricing
  { id: "anghami", name: "Anghami", tier: "A", industry: "Music Streaming", emails: ["partnerships@anghami.com", "brand@anghami.com", "influencers@anghami.com"], template: "retainer", deliverable: "Monthly Retainer", price: 3750, angle: "Arabic-language podcast format is tailor-made for Anghami's audio audience — MENA diaspora overlap is direct." },
  { id: "careem", name: "Careem", tier: "A", industry: "Super-app (MENA)", emails: ["brand@careem.com", "partnerships@careem.com"], template: "single", deliverable: "Reel + 3 Stories", price: 2250, angle: "UAE lifestyle + comedy is exactly their rider persona. Has worked with Arabic comedy creators consistently." },
  { id: "jahez", name: "Jahez", tier: "A", industry: "Food Delivery (Saudi/UAE)", emails: ["marketing@jahez.net", "partnerships@jahez.net"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Food content + Haraz coffee + 'feed 100 people' format = direct product match." },
  { id: "noon", name: "noon.com", tier: "A", industry: "E-commerce (MENA)", emails: ["influencers@noon.com", "partners@noon.com"], template: "single", deliverable: "UGC 3-Pack", price: 1650, angle: "Always running creator campaigns. UGC angle keeps content on their owned channels for paid use." },
  { id: "airalo", name: "Airalo", tier: "A", industry: "eSIM / Travel", emails: ["influencers@airalo.com", "partnerships@airalo.com"], template: "single", deliverable: "Reel + 3 Stories", price: 2250, angle: "MENA travelers + Gulf-to-abroad diaspora = their exact ICP. Story-format Airalo-on-trip content." },
  { id: "hungerstation", name: "HungerStation", tier: "A", industry: "Food Delivery (Saudi)", emails: ["marketing@hungerstation.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Saudi food delivery — MENA food content track record applies directly." },
  { id: "wio", name: "Wio Bank", tier: "A", industry: "Digital Bank (UAE)", emails: ["partnerships@wio.io"], template: "retainer", deliverable: "Monthly Retainer", price: 3750, angle: "Lifestyle/luxury audience match. Premium fees typical. Retainer locks in category exclusivity." },
  { id: "halara", name: "Halara MENA", tier: "A", industry: "Fashion (MENA)", emails: ["influencer@thehalara.com"], template: "single", deliverable: "UGC 3-Pack", price: 1650, angle: "Fashion + MENA diaspora audience. Volume UGC budgets, fast close rate." },

  // TIER B — US lifestyle/comedy, open to MENA creators
  { id: "gymshark", name: "Gymshark", tier: "B", industry: "Fitness Apparel", emails: ["athletes@gymshark.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Comedy creators perform well in Gymshark's feed. Apply via Gymshark Athletes program." },
  { id: "manscaped", name: "Manscaped", tier: "B", industry: "Grooming", emails: ["influencer@manscaped.com"], template: "ugc", deliverable: "UGC 3-Pack", price: 1650, angle: "Male lifestyle/comedy fits brand voice. Humor-in-grooming is already their tone. UGC angle = content they own." },
  { id: "ridge", name: "Ridge Wallet", tier: "B", industry: "Accessories", emails: ["creators@ridge.com", "hello@ridge.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Minimalist wallet fits his 'everyday carry' + streetwear aesthetic. Luxury automotive content is proof." },
  { id: "betterhelp", name: "BetterHelp", tier: "B", industry: "Mental Health / Telehealth", emails: ["partnerships@betterhelp.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "7-figure creator budget. Male mental health / lifestyle angles are their active search. Comedy tone works well." },
  { id: "squarespace", name: "Squarespace", tier: "B", industry: "Website Builder", emails: ["sponsors@squarespace.com"], template: "single", deliverable: "Single Reel", price: 2000, angle: "Consistent flat-fee sponsor at this creator size, $2-5K range. Podcast-format creator = natural fit." },
  { id: "raycon", name: "Raycon", tier: "B", industry: "Consumer Audio", emails: ["partnerships@raycon.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Comedy-friendly brand, always running campaigns. Audio product + podcast-format creator = direct overlap." },
  { id: "hellofresh", name: "HelloFresh", tier: "B", industry: "Meal Kit", emails: ["creators@hellofresh.com"], template: "single", deliverable: "UGC 3-Pack", price: 1650, angle: "Food content track record + MENA family-style cooking angle. UGC = their owned channel use." },

  // TIER C — Direct response, fastest close, often UGC-heavy
  { id: "duolingo", name: "Duolingo", tier: "C", industry: "EdTech", emails: ["creators@duolingo.com"], template: "ugc", deliverable: "UGC 3-Pack", price: 1650, angle: "Arabic-speaking comedy creator = rare combo. Language-comedy angle is exactly what they're sourcing." },
  { id: "cashapp", name: "Cash App", tier: "C", industry: "Fintech", emails: ["partnerships@cash.app"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Male lifestyle + fintech pays well. Fast decision makers, UGC packages close easily." },
  { id: "temu", name: "Temu", tier: "C", industry: "E-commerce (US)", emails: ["creators@temu.com"], template: "ugc", deliverable: "UGC 5-Pack", price: 2550, angle: "Volume UGC budgets, $300-800 per UGC easy close. Can package 5 for $2,550 total." },
  { id: "whop", name: "Whop", tier: "C", industry: "Creator Economy", emails: ["partnerships@whop.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Pays well for creator endorsements under 500K. Male lifestyle + comedy is their target demo." },
  { id: "beehiiv", name: "Beehiiv", tier: "C", industry: "Newsletter Platform", emails: ["partnerships@beehiiv.com"], template: "single", deliverable: "Single Reel", price: 1500, angle: "Actively sponsoring creators. Podcast-format creator = natural newsletter adjacency." },
];

// Template functions — take influencer + brand, return {subject, body}.
// Pulled directly from RADI-CAMPAIGN-1.md templates A/B/C with live substitution.
function generatePitch(templateKey, inf, brand) {
  const stats = {
    followers: fmtNum(inf.followers),
    engagement: `${inf.engagement}%`,
    views: inf.avgViews ? fmtNum(inf.avgViews) + " avg views/reel" : "strong video distribution",
  };
  const fullName = inf.name || inf.handle;

  if (templateKey === "retainer") {
    return {
      subject: `${fullName} x ${brand.name} — retainer proposal`,
      body: `Hi ${brand.name} team,

I manage ${fullName} (@${inf.handle}, ${stats.followers} IG). ${inf.bio ? inf.bio.split(/[.!?\n]/)[0].trim().slice(0, 120) + "." : `He's a ${inf.niche.toLowerCase()} creator`} Engagement rate sits at ${stats.engagement}, which is 2-3x the industry median for his size.

His audience is a strong fit for ${brand.name}: ${brand.angle}

I'd like to propose a monthly retainer: 2 reels + stories per month at $${brand.price.toLocaleString()}/mo, 1-month minimum. Content plan can focus on whatever ${brand.name} is pushing in the quarter — I'll draft a 1-page brief for month 1 if there's interest.

50% on signing, 50% on first post live. Flat fee, no commission structures.

Would it make sense to get on a 15-min call this week to talk scope?

Best,
[Your name]
[DealFlow Management]`,
    };
  }

  if (templateKey === "ugc") {
    return {
      subject: `${fullName} — UGC pitch for ${brand.name}`,
      body: `Hi ${brand.name} team,

I manage ${fullName} (@${inf.handle}, ${stats.followers} IG ${inf.niche.toLowerCase()} creator). His audience is a close match for your target demo — ${brand.angle}

Recent 90-day performance:
- ${stats.followers} followers
- ${stats.engagement} engagement rate (2-3x industry median at his size)
- ${stats.views}

Rather than a feed post, I'd propose a ${brand.deliverable} at $${brand.price.toLocaleString()} — videos delivered directly to ${brand.name} for use on your own channels, paid ads, and website. No posting on his feed.

Why this works:
- You get multiple pieces of content for less than most creators charge for a single feed post
- You own the content outright for paid use
- Turnaround is typically 7-10 days from deposit

50% on signing, 50% on delivery. Flat fee.

Interested in a quick call?

Best,
[Your name]
[DealFlow Management]`,
    };
  }

  // "single" — default cold outbound
  return {
    subject: `${fullName} x ${brand.name} — collaboration`,
    body: `Hi ${brand.name} team,

Quick intro — I manage ${fullName} (@${inf.handle}, ${stats.followers} IG ${inf.niche.toLowerCase()} creator). His audience is a close match for what ${brand.name} is building: ${brand.angle}

Recent 90 days:
- ${stats.followers} followers
- ${stats.engagement} engagement (2-3x industry median at his size)
- ${stats.views}

I'd propose a ${brand.deliverable} at $${brand.price.toLocaleString()}. Content angle can be scoped around whatever ${brand.name} is pushing this quarter. Organic usage included; paid ad rights available as an add-on.

50% on signing, 50% on go-live. Flat fee, no affiliate structures.

Happy to send the full media kit with the last 6 reel breakdowns.

Best,
[Your name]
[DealFlow Management]`,
  };
}

// Build a Gmail compose URL with pre-filled fields. Opens Gmail in a new tab
// with To/Subject/Body pre-populated. User logs into whichever Gmail account
// they want (e.g. their dedicated dealflow@ account) and hits Send.
function gmailComposeUrl({ to, subject, body }) {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: Array.isArray(to) ? to.join(",") : to,
    su: subject,
    body: body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

// Storage key for queue state (which brands sent, replied, etc.)
const QUEUE_STORAGE_KEY = "dealflow-outreach-queue";

function OutreachQueueTab({ influencer, deals, onAddDeal, notify }) {
  const [queueState, setQueueState] = useState({}); // { brandId: { status, sentAt, subject, body, priceOverride } }
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [editingSubject, setEditingSubject] = useState("");
  const [editingBody, setEditingBody] = useState("");
  const [editingPrice, setEditingPrice] = useState(0);
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Load persisted queue state
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(QUEUE_STORAGE_KEY);
        if (r) setQueueState(JSON.parse(r.value));
      } catch {}
    })();
  }, []);

  // Persist on change
  useEffect(() => {
    if (Object.keys(queueState).length > 0) {
      try { window.storage.set(QUEUE_STORAGE_KEY, JSON.stringify(queueState)); } catch {}
    }
  }, [queueState]);

  if (!influencer) {
    return <EmptyState icon="📧" title="Select a creator" subtitle="Go to Profiles, pick a creator, then come back here to queue personalized pitches to the right brands." />;
  }

  const selectedBrand = OUTREACH_BRANDS.find(b => b.id === selectedBrandId);

  // When a brand is selected, auto-draft the pitch (unless already saved)
  useEffect(() => {
    if (!selectedBrand) return;
    const saved = queueState[selectedBrand.id];
    if (saved?.subject && saved?.body) {
      setEditingSubject(saved.subject);
      setEditingBody(saved.body);
      setEditingPrice(saved.priceOverride || selectedBrand.price);
    } else {
      const pitch = generatePitch(selectedBrand.template, influencer, selectedBrand);
      setEditingSubject(pitch.subject);
      setEditingBody(pitch.body);
      setEditingPrice(selectedBrand.price);
    }
  }, [selectedBrandId, influencer?.id]);

  const saveDraft = () => {
    if (!selectedBrand) return;
    setQueueState(s => ({
      ...s,
      [selectedBrand.id]: {
        ...s[selectedBrand.id],
        subject: editingSubject,
        body: editingBody,
        priceOverride: editingPrice,
        status: s[selectedBrand.id]?.status || "drafted",
        draftedAt: s[selectedBrand.id]?.draftedAt || new Date().toISOString(),
      },
    }));
    notify(`Draft saved for ${selectedBrand.name}`);
  };

  const markSent = () => {
    if (!selectedBrand) return;
    // Save state
    setQueueState(s => ({
      ...s,
      [selectedBrand.id]: {
        ...s[selectedBrand.id],
        subject: editingSubject,
        body: editingBody,
        priceOverride: editingPrice,
        status: "sent",
        sentAt: new Date().toISOString(),
      },
    }));
    // Also push a deal into the main pipeline at "outreach" stage
    onAddDeal({
      influencerId: influencer.id,
      influencerHandle: influencer.handle,
      brandName: selectedBrand.name,
      brandContact: selectedBrand.emails[0],
      stage: "outreach",
      value: editingPrice,
      notes: `${selectedBrand.deliverable} · Tier ${selectedBrand.tier} · Queue-generated pitch`,
      type: selectedBrand.template === "ugc" ? "UGC" : selectedBrand.template === "retainer" ? "Retainer" : "Sponsored Content",
    });
    notify(`✓ Marked sent — ${selectedBrand.name} added to pipeline`);
  };

  const markReplied = (brandId) => {
    setQueueState(s => ({ ...s, [brandId]: { ...s[brandId], status: "replied", repliedAt: new Date().toISOString() } }));
    notify("Marked as replied — move to Pipeline to negotiate");
  };

  const markLost = (brandId) => {
    setQueueState(s => ({ ...s, [brandId]: { ...s[brandId], status: "lost" } }));
    notify("Marked as lost", "neutral");
  };

  const openInGmail = () => {
    if (!selectedBrand) return;
    // Save draft before launching Gmail
    saveDraft();
    const url = gmailComposeUrl({
      to: selectedBrand.emails,
      subject: editingSubject,
      body: editingBody,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const copyPitch = () => {
    navigator.clipboard.writeText(`To: ${selectedBrand.emails.join(", ")}\nSubject: ${editingSubject}\n\n${editingBody}`);
    notify("Pitch copied to clipboard");
  };

  // Stats
  const stats = {
    total: OUTREACH_BRANDS.length,
    drafted: OUTREACH_BRANDS.filter(b => queueState[b.id]?.status === "drafted").length,
    sent: OUTREACH_BRANDS.filter(b => queueState[b.id]?.status === "sent").length,
    replied: OUTREACH_BRANDS.filter(b => queueState[b.id]?.status === "replied").length,
    lost: OUTREACH_BRANDS.filter(b => queueState[b.id]?.status === "lost").length,
    potentialValue: OUTREACH_BRANDS.reduce((s, b) => s + (queueState[b.id]?.priceOverride || b.price), 0),
    sentValue: OUTREACH_BRANDS.filter(b => ["sent", "replied"].includes(queueState[b.id]?.status)).reduce((s, b) => s + (queueState[b.id]?.priceOverride || b.price), 0),
  };

  // Filter
  const filteredBrands = OUTREACH_BRANDS.filter(b => {
    if (tierFilter !== "all" && b.tier !== tierFilter) return false;
    const st = queueState[b.id]?.status || "pending";
    if (statusFilter !== "all" && st !== statusFilter) return false;
    return true;
  });

  const statusColor = (st) => ({
    pending: T.textDim,
    drafted: T.amber,
    sent: T.blue,
    replied: T.green,
    lost: T.red,
  })[st || "pending"] || T.textDim;

  const statusLabel = (st) => ({
    pending: "Not Started",
    drafted: "Draft Saved",
    sent: "Sent",
    replied: "Replied",
    lost: "Lost",
  })[st || "pending"] || "Not Started";

  const tierColor = (tier) => tier === "A" ? T.green : tier === "B" ? T.amber : T.blue;

  return (
    <div style={{ animation: "fadeUp 0.4s cubic-bezier(0.16,1,0.3,1)" }}>
      <SectionHeader
        title="📧 Outreach Queue"
        subtitle={`${OUTREACH_BRANDS.length} tiered brands for @${influencer.handle} · Your $4-5K/week channel`}
      />

      {/* Quick-start instructions — critical context for actually making this work */}
      <Card animate style={{ marginBottom: 16, padding: 16, border: `1px solid ${T.accentBorder}`, background: T.accentDim }}>
        <h3 style={{ fontSize: 14, fontWeight: 800, color: T.white, margin: "0 0 8px" }}>🎯 How to hit $5K this week</h3>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: T.text, lineHeight: 1.7 }}>
          <li><strong>Space it out.</strong> Send 1-2 pitches/day, not all at once. Mass-send = Gmail spam folder.</li>
          <li><strong>Start with Tier A (green).</strong> MENA brands reply 2-3x faster than US.</li>
          <li><strong>Click a brand → review the draft → personalize the [Your name] + any angle tweaks.</strong></li>
          <li><strong>Click "📧 Open in Gmail" → log into your dealflow@ Gmail in that tab → hit Send.</strong></li>
          <li><strong>Click "Mark Sent" here</strong> — auto-creates a deal in Pipeline at Outreach stage.</li>
          <li><strong>Follow up at day 3, then day 7.</strong> No reply by day 14 = Mark Lost.</li>
        </ol>
      </Card>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8, marginBottom: 16 }}>
        {[
          { label: "Total", value: stats.total, color: T.white },
          { label: "Drafted", value: stats.drafted, color: T.amber },
          { label: "Sent", value: stats.sent, color: T.blue },
          { label: "Replied", value: stats.replied, color: T.green },
          { label: "Lost", value: stats.lost, color: T.red },
          { label: "Sent Value", value: fmtMoney(stats.sentValue), color: T.green, mono: true },
          { label: "Total Potential", value: fmtMoney(stats.potentialValue), color: T.accent, mono: true },
        ].map((s, i) => (
          <Card key={i} style={{ textAlign: "center", padding: 12 }}>
            <div style={{ fontSize: s.mono ? 16 : 22, fontWeight: 900, color: s.color, fontFamily: T.mono, letterSpacing: "-0.02em" }}>{s.value}</div>
            <div style={{ fontSize: 9, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {["all", "A", "B", "C"].map(t => (
            <button key={t} onClick={() => setTierFilter(t)} style={{
              padding: "5px 12px", borderRadius: T.radiusXs,
              border: `1px solid ${tierFilter === t ? T.accent : T.border}`,
              background: tierFilter === t ? T.accentDim : "transparent",
              color: tierFilter === t ? T.white : T.textMuted,
              fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: T.font,
            }}>{t === "all" ? "All Tiers" : `Tier ${t}`}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {[["all", "All"], ["pending", "Not Started"], ["drafted", "Draft"], ["sent", "Sent"], ["replied", "Replied"]].map(([v, l]) => (
            <button key={v} onClick={() => setStatusFilter(v)} style={{
              padding: "5px 12px", borderRadius: T.radiusXs,
              border: `1px solid ${statusFilter === v ? T.accent : T.border}`,
              background: statusFilter === v ? T.accentDim : "transparent",
              color: statusFilter === v ? T.white : T.textMuted,
              fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: T.font,
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 14, alignItems: "flex-start" }}>
        {/* LEFT: Brand list */}
        <Card animate style={{ padding: 12, maxHeight: "70vh", overflowY: "auto" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
            Brands ({filteredBrands.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {filteredBrands.map(brand => {
              const q = queueState[brand.id];
              const st = q?.status || "pending";
              const active = selectedBrandId === brand.id;
              return (
                <button key={brand.id} onClick={() => setSelectedBrandId(brand.id)} style={{
                  textAlign: "left", padding: "10px 12px", borderRadius: T.radiusXs,
                  border: `1px solid ${active ? T.accent : T.border}`,
                  background: active ? T.accentDim : "transparent",
                  cursor: "pointer", fontFamily: T.font,
                  transition: "all 0.2s ease",
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                      <span style={{
                        fontSize: 9, fontWeight: 800, padding: "2px 6px",
                        borderRadius: 4, background: `${tierColor(brand.tier)}22`,
                        color: tierColor(brand.tier), letterSpacing: "0.05em",
                      }}>T{brand.tier}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: T.white, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{brand.name}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: T.green, fontFamily: T.mono }}>{fmtMoney(q?.priceOverride || brand.price)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 10, color: T.textDim, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{brand.deliverable}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, color: statusColor(st), whiteSpace: "nowrap" }}>● {statusLabel(st)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* RIGHT: Draft editor */}
        <Card animate style={{ padding: 16, minHeight: 400 }}>
          {!selectedBrand ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: T.textMuted }}>
              <div style={{ fontSize: 42, marginBottom: 10 }}>👈</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 4 }}>Pick a brand to draft a pitch</div>
              <div style={{ fontSize: 12 }}>Start with Tier A (green) — highest close rate.</div>
            </div>
          ) : (
            <>
              {/* Brand header */}
              <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${T.border}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: T.white }}>{selectedBrand.name}</h3>
                  <span style={{
                    fontSize: 10, fontWeight: 800, padding: "3px 8px",
                    borderRadius: 4, background: `${tierColor(selectedBrand.tier)}22`,
                    color: tierColor(selectedBrand.tier),
                  }}>TIER {selectedBrand.tier}</span>
                </div>
                <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 6 }}>{selectedBrand.industry}</div>
                <div style={{ fontSize: 11, color: T.textDim, fontStyle: "italic", lineHeight: 1.5, padding: "8px 10px", background: "rgba(255,255,255,0.02)", borderRadius: T.radiusXs, borderLeft: `2px solid ${T.accent}` }}>
                  <strong style={{ color: T.accent, fontStyle: "normal" }}>Pitch angle:</strong> {selectedBrand.angle}
                </div>
              </div>

              {/* Target deliverable + price */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 4 }}>Target Deliverable</label>
                  <div style={{ padding: "9px 13px", borderRadius: T.radiusXs, background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`, color: T.white, fontSize: 13, fontWeight: 600 }}>
                    {selectedBrand.deliverable}
                  </div>
                </div>
                <Input label="Target Price ($)" type="number" value={String(editingPrice)} onChange={v => setEditingPrice(parseInt(v) || 0)} />
              </div>

              {/* Recipients */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 10, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 4 }}>To ({selectedBrand.emails.length} address{selectedBrand.emails.length > 1 ? "es" : ""})</label>
                <div style={{ padding: "8px 12px", borderRadius: T.radiusXs, background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}`, fontSize: 12, color: T.accent, fontFamily: T.mono, wordBreak: "break-all" }}>
                  {selectedBrand.emails.join(", ")}
                </div>
              </div>

              {/* Subject */}
              <div style={{ marginBottom: 12 }}>
                <Input label="Subject" value={editingSubject} onChange={setEditingSubject} />
              </div>

              {/* Body */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 10, fontWeight: 700, color: T.textDim, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 4 }}>Pitch Body — edit freely before sending</label>
                <textarea value={editingBody} onChange={e => setEditingBody(e.target.value)} style={{
                  width: "100%", minHeight: 300, padding: "10px 12px", borderRadius: T.radiusXs,
                  background: "rgba(0,0,0,0.25)", border: `1px solid ${T.border}`,
                  color: T.white, fontSize: 12, fontFamily: T.mono, lineHeight: 1.5, resize: "vertical", outline: "none",
                }} />
              </div>

              {/* Action bar */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 14, borderTop: `1px solid ${T.border}` }}>
                <Btn variant="primary" onClick={openInGmail}>📧 Open in Gmail</Btn>
                <Btn variant="secondary" size="sm" onClick={copyPitch}>⎘ Copy</Btn>
                <Btn variant="secondary" size="sm" onClick={saveDraft}>💾 Save Draft</Btn>
                <div style={{ flex: 1 }} />
                <Btn variant="success" size="sm" onClick={markSent}>✓ Mark Sent</Btn>
                {queueState[selectedBrand.id]?.status === "sent" && (
                  <Btn variant="success" size="sm" onClick={() => markReplied(selectedBrand.id)}>💬 Replied</Btn>
                )}
                <Btn variant="ghost" size="sm" onClick={() => markLost(selectedBrand.id)}>✕ Lost</Btn>
              </div>

              {/* Status timeline */}
              {queueState[selectedBrand.id]?.sentAt && (
                <div style={{ marginTop: 14, padding: 10, background: "rgba(255,255,255,0.02)", borderRadius: T.radiusXs, border: `1px solid ${T.border}`, fontSize: 11, color: T.textDim, fontFamily: T.mono }}>
                  Sent {fmtDate(queueState[selectedBrand.id].sentAt)}
                  {queueState[selectedBrand.id].repliedAt && ` · Replied ${fmtDate(queueState[selectedBrand.id].repliedAt)}`}
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
