@echo off
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is required to run the uninstaller.
) else (
  node "%~dp0app\install.mjs" --uninstall %*
)
echo.
pause
