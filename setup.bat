@echo off
REM DealFlow — one-command setup for Windows
REM Run this by double-clicking from inside the dealflow folder.

echo.
echo 🚀 DealFlow Setup
echo ==================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo ❌ Node.js not installed. Install LTS from https://nodejs.org
  pause
  exit /b 1
)
echo ✓ Node.js installed

where git >nul 2>nul
if errorlevel 1 (
  echo ❌ Git not installed. Download from https://git-scm.com/download/win
  pause
  exit /b 1
)
echo ✓ Git installed

echo.
echo 📦 Installing dependencies (this takes ~30 seconds)...
call npm install
if errorlevel 1 (
  echo ❌ npm install failed
  pause
  exit /b 1
)

echo.
echo 🔧 Setting up git...
if not exist .git (
  git init -b main
  echo    → Initialized fresh git repo on 'main' branch
) else (
  echo    → Git already initialized, skipping
)

git add .
git diff --staged --quiet
if errorlevel 1 (
  git commit -m "Initial DealFlow v3 commit" >nul
  echo    → Created first commit
) else (
  echo    → No changes to commit
)

echo.
echo ✅ Local setup complete!
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 📋 YOUR NEXT STEPS
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo 1. Create a GitHub repo: https://github.com/new
echo    Name: dealflow  (private recommended)
echo    Do NOT add README or .gitignore (we already have them)
echo.
echo 2. Run these two commands (replace YOUR_USERNAME):
echo.
echo    git remote add origin https://github.com/YOUR_USERNAME/dealflow.git
echo    git push -u origin main
echo.
echo 3. Deploy on Vercel: https://vercel.com/new
echo    Import the dealflow repo (framework: Vite, auto-detected)
echo    Click Deploy — takes ~60 seconds
echo.
echo 4. Vercel → Settings → Environment Variables → Add New
echo    Key:   ANTHROPIC_API_KEY
echo    Value: sk-ant-... (from https://console.anthropic.com/settings/keys)
echo    Save
echo.
echo 5. Deployments → ⋯ menu on latest → Redeploy
echo.
echo 6. Verify: https://YOUR-APP.vercel.app/api/health
echo.
echo Full guide: see DEPLOY.md
echo.
pause
