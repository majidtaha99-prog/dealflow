// api/health.js — Simple diagnostic endpoint
// Hit this in your browser to verify Vercel functions are live and
// your ANTHROPIC_API_KEY is configured.
//
// Visit: https://your-app.vercel.app/api/health
// Or locally: http://localhost:3000/api/health (requires `vercel dev`)

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");

  return res.status(200).json({
    ok: true,
    timestamp: new Date().toISOString(),
    runtime: "vercel-serverless",
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    endpoints: {
      "/api/scrape": "POST with { handle, platform } — no key required",
      "/api/claude": "POST Anthropic-format body — requires ANTHROPIC_API_KEY",
      "/api/health": "GET — this endpoint",
    },
    notes: [
      !process.env.ANTHROPIC_API_KEY
        ? "⚠️ ANTHROPIC_API_KEY not set — Media Kit AI will fail. Set in Vercel → Settings → Env Vars → Redeploy."
        : "✓ ANTHROPIC_API_KEY is set — Media Kit AI should work.",
    ],
  });
}
