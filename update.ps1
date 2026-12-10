# update.ps1  -  Actualiza "Claude Sessions" a la ultima version.
# Hace git pull (si es un clon) y vuelve a desplegar. Uso: doble clic en update.bat.
param([switch]$Quiet)
$ErrorActionPreference = "Stop"
$repo = $PSScriptRoot
function Say($m,$c="Gray"){ if(-not $Quiet){ Write-Host $m -ForegroundColor $c } }
function Ver($p){ if(Test-Path $p){ (Get-Content $p -Raw).Trim() } else { "?" } }

Say "== Claude Sessions - actualizacion ==" "Magenta"
$before = Ver (Join-Path $repo "VERSION")

if (Test-Path (Join-Path $repo ".git")) {
  if (Get-Command git -ErrorAction SilentlyContinue) {
    Say "Descargando ultima version (git pull)..."
    git -C $repo pull --ff-only
  } else {
    Write-Warning "git no esta instalado. Descarga el repo de nuevo (Code > Download ZIP) y ejecuta install.bat."
  }
} else {
  Write-Warning "Esta carpeta no es un clon de git. Vuelve a descargar el repo para tener la ultima version."
}

$after = Ver (Join-Path $repo "VERSION")
Say "Version: $before  ->  $after"

# Re-desplegar (idempotente)
& (Join-Path $repo "install.ps1") -Quiet
Say ""
Say "Actualizado. Cierra y reabre 'Claude Sessions'." "Green"
