@echo off
REM Instalador de "Claude Sessions" (doble clic).
REM Evita el bloqueo de ExecutionPolicy llamando a PowerShell con -Bypass.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
echo.
pause
