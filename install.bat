@echo off
REM Claude Sessions installer (double-click). Uses Node.js when present; otherwise the legacy PowerShell/HTA version.
where node >nul 2>&1
if %errorlevel%==0 (
  node "%~dp0app\install.mjs" %*
) else (
  echo Node.js 18+ not found: installing the legacy Windows-only version. Get Node from https://nodejs.org for the new app.
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
)
echo.
pause
