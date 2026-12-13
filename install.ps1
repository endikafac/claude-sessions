# install.ps1  -  Instala "Claude Sessions" para el usuario actual.
# Uso:  clic derecho > Ejecutar con PowerShell
#   o:  powershell -ExecutionPolicy Bypass -File install.ps1 [-ProjectsRoot "C:\ruta"] [-Quiet]
#
# Modelo:
#   - Fuente (este repo): solo codigo.
#   - Runtime por usuario: %LOCALAPPDATA%\claude-sessions  (app desplegada + registro generado).
# Idempotente: re-ejecutable, con copia de seguridad de settings.json y sin duplicar accesos/hooks.

param(
  [string[]]$ProjectsRoot = @(),   # admite varias: -ProjectsRoot "C:\PSProjects","G:\Mi unidad\Proyectos"
  [switch]$Quiet,
  [switch]$NoHook
)
$ErrorActionPreference = "Stop"
function Say($m,$c="Gray"){ if(-not $Quiet){ Write-Host $m -ForegroundColor $c } }

$repo = $PSScriptRoot
$data = Join-Path $env:LOCALAPPDATA "claude-sessions"
if (-not $ProjectsRoot.Count) { $ProjectsRoot = @((Split-Path $repo)) }   # por defecto: la carpeta que contiene al repo
$mshta = Join-Path $env:WINDIR "System32\mshta.exe"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

Say "== Claude Sessions - instalacion ==" "Magenta"
Say "Fuente:  $repo"
Say "Runtime: $data"
Say "Raices de proyectos a escanear: $($ProjectsRoot -join ' , ')"

# --- Prerrequisitos (solo Windows + PowerShell, ya incluidos; el CLI 'claude' es opcional) ---
function Have($c){ $null -ne (Get-Command $c -ErrorAction SilentlyContinue) }
if (Have claude) { Say "[OK] Claude Code CLI detectado" "Green" } else { Write-Warning "'claude' no esta en el PATH. El boton 'Abrir Claude Code' no funcionara hasta instalarlo (el resto del panel si funciona)." }

# --- Desplegar la app al runtime por usuario ---
New-Item -ItemType Directory -Force -Path $data | Out-Null
foreach ($f in @("dashboard.hta","scan-sessions.ps1","live-sessions.ps1","focus-session.ps1","claude-sessions.ico","VERSION")) {
  Copy-Item (Join-Path $repo $f) (Join-Path $data $f) -Force
}
# Sin BOM: Set-Content -Encoding UTF8 lo antepone en PowerShell 5.1 y hay parsers
# (JSON.parse de Node, entre ellos) que revientan con el.
# No pisar una config existente (update.bat la reescribia con una sola raiz):
# solo se crea si falta o si se pasa -ProjectsRoot explicitamente.
$cfgPath = Join-Path $data "config.json"
if (-not (Test-Path $cfgPath) -or $PSBoundParameters.ContainsKey("ProjectsRoot")) {
  $cfgJson = @{ roots = @($ProjectsRoot) } | ConvertTo-Json -Depth 3
  [IO.File]::WriteAllText($cfgPath, $cfgJson, $utf8NoBom)
}
Say "[OK] App desplegada en $data"

# --- Accesos directos (Escritorio + Menu Inicio) ---
$htaData  = Join-Path $data "dashboard.hta"
$iconData = Join-Path $data "claude-sessions.ico"
$ws = New-Object -ComObject WScript.Shell
foreach ($dir in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $lnk = Join-Path $dir "Claude Sessions.lnk"
  $s = $ws.CreateShortcut($lnk)
  $s.TargetPath = $mshta; $s.Arguments = '"' + $htaData + '"'
  $s.WorkingDirectory = $data; $s.IconLocation = $iconData
  $s.Description = "Claude Sessions"; $s.Save()
  Say "[OK] Acceso: $lnk"
}

# --- Hook SessionEnd (refresca el registro al salir) ---
if ($NoHook) { Say "[skip] Hook gestionado por el plugin (-NoHook)." }
else {
$settings = Join-Path $env:USERPROFILE ".claude\settings.json"
$cmd = 'powershell -NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $data "scan-sessions.ps1") + '"'
try {
  if (Test-Path $settings) { Copy-Item $settings "$settings.bak" -Force; $json = Get-Content $settings -Raw | ConvertFrom-Json }
  else { New-Item -ItemType Directory -Force -Path (Split-Path $settings) | Out-Null; $json = [pscustomobject]@{} }
  if (-not ($json.PSObject.Properties.Name -contains "hooks")) { $json | Add-Member hooks ([pscustomobject]@{}) -Force }
  $entry = [pscustomobject]@{ hooks = @([pscustomobject]@{ type="command"; command=$cmd; timeout=30 }) }
  $existing = @()
  if ($json.hooks.PSObject.Properties.Name -contains "SessionEnd") {
    $existing = @($json.hooks.SessionEnd | Where-Object { ($_.hooks | ForEach-Object { $_.command }) -notmatch 'claude-sessions' })
  }
  $json.hooks | Add-Member SessionEnd (@($existing) + $entry) -Force
  # settings.json lo lee Claude Code con Node: sin BOM, o falla al parsearlo.
  [IO.File]::WriteAllText($settings, ($json | ConvertTo-Json -Depth 40), $utf8NoBom)
  Say "[OK] Hook SessionEnd en $settings (copia: settings.json.bak). Abre /hooks o reinicia para activarlo ya." "Green"
} catch {
  Write-Warning "No pude editar settings.json: $($_.Exception.Message)"
  Say "Anade a mano en 'hooks' > SessionEnd > command: $cmd"
}
}

# --- Primer escaneo ---
& (Join-Path $data "scan-sessions.ps1")

Say ""
Say "Listo. Abre 'Claude Sessions' (Escritorio o menu Inicio). Anclalo a la barra de tareas con clic derecho > Anclar." "Green"
