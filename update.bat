@echo off
REM Claude Sessions updater (double-click): git pull + reinstall.
git -C "%~dp0." pull --ff-only
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 18+ is required.
) else (
  node "%~dp0app\install.mjs"
)
echo.
pause
