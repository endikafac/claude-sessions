@echo off
REM Actualizador de "Claude Sessions" (doble clic): git pull + re-despliegue.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update.ps1"
echo.
pause
