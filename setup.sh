#!/usr/bin/env bash
# DealFlow — one-command setup
# Run this from inside the dealflow folder. It will:
#   1. Install npm dependencies
#   2. Initialize git (if not already)
#   3. Create the first commit
#   4. Print the exact next commands to run

set -e

echo ""
echo "🚀 DealFlow Setup"
echo "=================="
echo ""

# Check node is installed
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not installed. Install from https://nodejs.org (LTS version)."
  exit 1
fi
echo "✓ Node.js $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
  echo "❌ npm not found. Reinstall Node.js from https://nodejs.org"
  exit 1
fi
echo "✓ npm $(npm --version)"

# Check git
if ! command -v git &> /dev/null; then
  echo "❌ Git not installed."
  echo "   Mac:   xcode-select --install"
  echo "   Win:   https://git-scm.com/download/win"
  exit 1
fi
echo "✓ git $(git --version | awk '{print $3}')"

echo ""
echo "📦 Installing dependencies (this takes ~30 seconds)..."
npm install

echo ""
echo "🔧 Setting up git..."
if [ ! -d .git ]; then
  git init -b main
  echo "   → Initialized fresh git repo on 'main' branch"
else
  echo "   → Git already initialized, skipping"
fi

git add .
if git diff --staged --quiet; then
  echo "   → No changes to commit"
else
  git commit -m "Initial DealFlow v3 commit" > /dev/null
  echo "   → Created first commit"
fi

echo ""
echo "✅ Local setup complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 YOUR NEXT STEPS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. Create a GitHub repo (private recommended):"
echo "   → https://github.com/new"
echo "   → Name it 'dealflow', do NOT add README or .gitignore"
echo "   → Click Create repository"
echo ""
echo "2. GitHub will show you 3 commands. You only need these 2:"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/dealflow.git"
echo "   git push -u origin main"
echo ""
echo "3. Deploy on Vercel:"
echo "   → https://vercel.com/new"
echo "   → Import the 'dealflow' repo (framework: Vite, auto-detected)"
echo "   → Click Deploy — takes ~60 seconds"
echo ""
echo "4. Add your Anthropic API key on Vercel:"
echo "   → Settings → Environment Variables → Add New"
echo "   → Key: ANTHROPIC_API_KEY"
echo "   → Value: sk-ant-... (from https://console.anthropic.com/settings/keys)"
echo "   → Check: Production, Preview, Development"
echo "   → Save"
echo ""
echo "5. Redeploy so the env var takes effect:"
echo "   → Deployments → ⋯ menu on latest → Redeploy"
echo ""
echo "6. Verify it all works — open in browser:"
echo "   → https://YOUR-APP.vercel.app/api/health"
echo "   → Should show {\"ok\":true,\"hasAnthropicKey\":true}"
echo ""
echo "Full guide with troubleshooting: see DEPLOY.md"
echo ""
