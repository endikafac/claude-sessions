@echo off
REM Claude Sessions installer (double-click). Needs Node.js 18+.
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 18+ is required. Install it with:  winget install OpenJS.NodeJS.LTS
  echo or from https://nodejs.org , then run this file again.
) else (
  node "%~dp0app\install.mjs" %*
)
echo.
pause
