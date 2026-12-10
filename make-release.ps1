# make-release.ps1  -  Publica una release en GitHub con la version de VERSION.
# Uso:  powershell -ExecutionPolicy Bypass -File make-release.ps1
# Requiere: git y gh (GitHub CLI) autenticado.
# Normalmente NO hace falta: el GitHub Action crea la release solo al hacer push
# de un cambio en VERSION. Este script es el equivalente manual.
$ErrorActionPreference = "Stop"
$repo = $PSScriptRoot
Set-Location $repo

$ver = (Get-Content (Join-Path $repo "VERSION") -Raw).Trim()
$tag = "v$ver"
Write-Host "== Release $tag ==" -ForegroundColor Magenta

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw "Falta GitHub CLI (gh)." }

# Aviso si hay cambios sin commitear (la release usa lo que hay en HEAD)
if (git status --porcelain) { Write-Warning "Hay cambios sin commitear; la release se hara desde el ultimo commit (HEAD). Haz commit/push antes si quieres incluirlos." }

if (gh release view $tag 2>$null) { throw "La release $tag ya existe. Sube el numero en VERSION." }

$zip = "claude-sessions-$ver.zip"
git archive --format=zip -o $zip HEAD
try {
  gh release create $tag $zip --title "Claude Sessions v$ver" --generate-notes
  Write-Host "Release publicada: $tag" -ForegroundColor Green
} finally {
  Remove-Item $zip -ErrorAction SilentlyContinue
}
