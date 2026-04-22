@echo off
REM DealFlow — one-command setup for Windows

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
echo 📦 Installing dependencies (~30 seconds)...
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
  git commit -m "Initial DealFlow v3.1 commit" >nul
  echo    → Created first commit
) else (
  echo    → No changes to commit
)

echo.
echo ✅ Local setup complete!
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 📋 NEXT STEPS
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo 1. GitHub repo: https://github.com/new
echo    Name: dealflow  ^|  Don't add README or .gitignore
echo.
echo 2. Push (replace YOUR_USERNAME):
echo.
echo    git remote add origin https://github.com/YOUR_USERNAME/dealflow.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 3. Deploy: https://vercel.com/new → Import → Deploy
echo.
echo 4. Add creator: Profiles → 📋 Paste Replit JSON
echo.
echo Full guide: DEPLOY.md
echo.
pause
