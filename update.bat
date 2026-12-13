@echo off
REM Claude Sessions updater (double-click): git pull + reinstall.
git -C "%~dp0." pull --ff-only
where node >nul 2>&1
if %errorlevel%==0 (
  node "%~dp0app\install.mjs"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update.ps1"
)
echo.
pause
