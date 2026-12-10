# uninstall.ps1  -  Desinstala "Claude Sessions" del usuario actual.
# Revierte lo que hizo install.ps1: accesos, hook SessionEnd y la carpeta de runtime.
# NO toca el repo fuente ni los LAST_SESSION.md de tus proyectos.
# Uso:  doble clic en uninstall.bat  (o)  powershell -ExecutionPolicy Bypass -File uninstall.ps1

param([switch]$Quiet)
$ErrorActionPreference = "Stop"
function Say($m,$c="Gray"){ if(-not $Quiet){ Write-Host $m -ForegroundColor $c } }

$data = Join-Path $env:LOCALAPPDATA "claude-sessions"
Say "== Claude Sessions - desinstalacion ==" "Magenta"

# 1) Accesos directos (Escritorio + Menu Inicio)
foreach ($dir in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $lnk = Join-Path $dir "Claude Sessions.lnk"
  if (Test-Path $lnk) { Remove-Item $lnk -Force; Say "[OK] Acceso eliminado: $lnk" }
}

# 2) Hook SessionEnd en settings.json (con copia de seguridad)
$settings = Join-Path $env:USERPROFILE ".claude\settings.json"
if (Test-Path $settings) {
  try {
    Copy-Item $settings "$settings.bak" -Force
    $json = Get-Content $settings -Raw | ConvertFrom-Json
    if ($json.hooks -and ($json.hooks.PSObject.Properties.Name -contains "SessionEnd")) {
      $kept = @($json.hooks.SessionEnd | Where-Object { ($_.hooks | ForEach-Object { $_.command }) -notmatch 'claude-sessions' })
      if ($kept.Count -gt 0) { $json.hooks.SessionEnd = $kept }
      else { $json.hooks.PSObject.Properties.Remove("SessionEnd") | Out-Null }
      $json | ConvertTo-Json -Depth 40 | Set-Content $settings -Encoding UTF8
      Say "[OK] Hook SessionEnd eliminado de settings.json (copia: settings.json.bak)"
    } else { Say "[i] No habia hook SessionEnd que eliminar." }
  } catch { Write-Warning "No pude editar settings.json: $($_.Exception.Message)" }
}

# 3) Carpeta de runtime (app desplegada + registro generado)
if (Test-Path $data) { Remove-Item $data -Recurse -Force; Say "[OK] Runtime eliminado: $data" }
else { Say "[i] No habia carpeta de runtime." }

Say ""
Say "Desinstalado. El repo fuente y los LAST_SESSION.md de tus proyectos NO se han tocado." "Green"
