@echo off
where node >nul 2>&1
if %errorlevel%==0 (
  node "%~dp0app\install.mjs" --uninstall %*
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0uninstall.ps1"
)
echo.
pause
