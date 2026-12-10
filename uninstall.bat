@echo off
REM Desinstalador de "Claude Sessions" (doble clic).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0uninstall.ps1"
echo.
pause
