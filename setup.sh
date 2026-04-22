#!/usr/bin/env bash
# DealFlow — one-command setup
set -e

echo ""
echo "🚀 DealFlow Setup"
echo "=================="
echo ""

if ! command -v node &> /dev/null; then
  echo "❌ Node.js not installed. Install LTS from https://nodejs.org"
  exit 1
fi
echo "✓ Node.js $(node --version)"

if ! command -v npm &> /dev/null; then
  echo "❌ npm not found."
  exit 1
fi
echo "✓ npm $(npm --version)"

if ! command -v git &> /dev/null; then
  echo "❌ Git not installed."
  echo "   Mac:   xcode-select --install"
  echo "   Linux: sudo apt install git"
  exit 1
fi
echo "✓ git $(git --version | awk '{print $3}')"

echo ""
echo "📦 Installing dependencies (~30 seconds)..."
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
  # Handle missing identity gracefully
  if ! git config user.email > /dev/null; then
    echo ""
    echo "⚠️  Git identity not set. Enter your details:"
    read -p "   Email: " USER_EMAIL
    read -p "   Name:  " USER_NAME
    git config user.email "$USER_EMAIL"
    git config user.name "$USER_NAME"
  fi
  git commit -m "Initial DealFlow v3.1 commit" > /dev/null
  echo "   → Created first commit"
fi

echo ""
echo "✅ Local setup complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 NEXT STEPS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. Create empty GitHub repo at https://github.com/new"
echo "   Name: dealflow  |  Don't add README or .gitignore"
echo ""
echo "2. Push it (replace YOUR_USERNAME):"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/dealflow.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "   When asked for a password, use a Personal Access Token:"
echo "   https://github.com/settings/tokens/new → check 'repo' → generate"
echo ""
echo "3. Deploy: https://vercel.com/new → Import 'dealflow' → Deploy"
echo ""
echo "4. First creator: go to Profiles → 📋 Paste Replit JSON"
echo "   Paste your Replit scraper output → ✓ Import Creator"
echo ""
echo "Full guide: DEPLOY.md"
echo "Import guide: HOW-TO-IMPORT-JSON.md"
echo ""
