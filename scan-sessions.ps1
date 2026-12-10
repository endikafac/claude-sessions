# scan-sessions.ps1  (escaner sin dependencias: solo PowerShell)
# Escanea la carpeta de proyectos buscando LAST_SESSION.md y regenera, JUNTO a este script:
#   - claude-sessions.jsonl  (lo lee el dashboard)
#   - CLAUDE-SESSIONS.md      (tabla legible)
#
# Raices de proyectos (prioridad): argumento -Root  >  $env:CLAUDE_SESSIONS_ROOT  >  config.json  >  carpeta padre de este script
# Admite varias, porque los proyectos no tienen por que colgar todos del mismo sitio:
#   -Root "C:\PSProjects","G:\Mi unidad\_Migracion"      varias por argumento
#   $env:CLAUDE_SESSIONS_ROOT = "C:\a;G:\b"              separadas por ';'
#   config.json: { "roots": ["C:\\a", "G:\\b"] }         formato nuevo
#   config.json: { "root":  "C:\\a" }                    formato viejo, sigue valiendo
param([string[]]$Root = @())
$ErrorActionPreference = "Stop"
$HERE = $PSScriptRoot

function Resolve-Roots {
  if ($Root.Count) { return $Root }
  if ($env:CLAUDE_SESSIONS_ROOT) { return ($env:CLAUDE_SESSIONS_ROOT -split ';') }
  $cfg = Join-Path $HERE "config.json"
  if (Test-Path $cfg) {
    try {
      $c = Get-Content $cfg -Raw | ConvertFrom-Json
      if     ($c.roots) { return @($c.roots) }
      elseif ($c.root)  { return @($c.root) }
    } catch {}
  }
  return @((Split-Path $HERE))
}

# Una raiz en una unidad de red o en Drive puede no estar montada. Se omite con aviso
# en vez de abortar: mejor un registro incompleto que ninguno. Si no queda ninguna,
# se sale sin tocar los ficheros, que es lo contrario de dejarlos vacios.
$roots = @(Resolve-Roots | ForEach-Object { $_.Trim() } | Where-Object { $_ } | Select-Object -Unique)
foreach ($a in ($roots | Where-Object { -not (Test-Path -LiteralPath $_) })) {
  Write-Warning "Raiz no accesible, se omite: $a"
}
$roots = @($roots | Where-Object { Test-Path -LiteralPath $_ })
if (-not $roots.Count) {
  Write-Warning "Ninguna raiz accesible. El registro se deja como estaba."
  exit 1
}
$skip = @("node_modules",".git","dist","build","target",".next","_sessions")

# Exclusiones por ruta, de config.json: { "exclude": ["\\datos\\", "\\backup\\"] }
# Sirven para las copias congeladas (una instantanea de migracion, un backup), que
# contienen proyectos enteros con su LAST_SESSION.md y los duplicarian en el registro
# apuntando a una carpeta muerta.
$exclude = @()
$cfgFile = Join-Path $HERE "config.json"
if (Test-Path $cfgFile) {
  try { $c = Get-Content $cfgFile -Raw | ConvertFrom-Json; if ($c.exclude) { $exclude = @($c.exclude) } } catch {}
}
$found = New-Object System.Collections.Generic.List[string]

# "Activo": Claude ha tocado el transcript de ese proyecto en los ultimos N minutos
# (~/.claude/projects/<cwd-codificado>). Es una senal de actividad reciente, no de "pestaña abierta".
$projRoot = Join-Path $env:USERPROFILE ".claude\projects"
$activeSince = (Get-Date).AddMinutes(-15)
function Test-Active($dir){
  try {
    $enc = ($dir -replace '[:\\/]','-')
    $p = Join-Path $projRoot $enc
    if (-not (Test-Path $p)) { return $false }
    $r = Get-ChildItem -LiteralPath $p -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -gt $activeSince } | Select-Object -First 1
    return [bool]$r
  } catch { return $false }
}

function Walk($dir,$depth){
  if ($depth -gt 4) { return }
  $items = $null; try { $items = Get-ChildItem -LiteralPath $dir -Force -ErrorAction Stop } catch { return }
  foreach ($it in $items) {
    if ($it.PSIsContainer) { if ($skip -contains $it.Name) { continue }; Walk $it.FullName ($depth+1) }
    elseif ($it.Name -ieq "LAST_SESSION.md") { $found.Add($it.FullName) }
  }
}
foreach ($r in $roots) { Walk $r 0 }

# Dos raices pueden solaparse (una dentro de otra) y devolver el mismo fichero dos veces.
$found = @($found | Select-Object -Unique)

if ($exclude.Count) {
  $antes = $found.Count
  $found = @($found | Where-Object { $p = $_; -not ($exclude | Where-Object { $p -like "*$_*" }) })
  $fuera = $antes - $found.Count
  if ($fuera -gt 0) { Write-Host "Excluidas $fuera por 'exclude' de config.json." }
}

$rows = foreach ($f in $found) {
  $fi = Get-Item -LiteralPath $f
  $dir = Split-Path $f -Parent
  $sum = ""
  foreach ($line in (Get-Content -LiteralPath $f -Encoding UTF8 -ErrorAction SilentlyContinue)) {
    $t = $line.Trim(); if ($t) { $sum = ($t -replace '^#+\s*',''); if ($sum.Length -gt 110) { $sum = $sum.Substring(0,107)+"..." }; break }
  }
  [pscustomobject]@{ ts=$fi.LastWriteTime; fecha=$fi.LastWriteTime.ToString("yyyy-MM-dd HH:mm"); proj=(Split-Path $dir -Leaf); dir=$dir; last=$f; resumen=$sum; active=(Test-Active $dir) }
}
$rows = @($rows | Sort-Object ts -Descending)

$utf8 = New-Object System.Text.UTF8Encoding($false)   # UTF-8 sin BOM
$jsonl = ($rows | ForEach-Object {
  [pscustomobject]@{ fecha=$_.fecha; proj=$_.proj; dir=$_.dir; last=$_.last; resumen=$_.resumen; active=$_.active } | ConvertTo-Json -Compress
}) -join "`n"
[IO.File]::WriteAllText((Join-Path $HERE "claude-sessions.jsonl"), $jsonl + $(if ($rows.Count) { "`n" } else { "" }), $utf8)

$listaRaices = ($roots -join " , ")
$md = "# Registro de sesiones de Claude Code`n`n"
$md += "Generado desde: $listaRaices . Para retomar: abre Claude Code en la carpeta, o usa el dashboard.`n`n"
$md += "| Fecha (mod.) | Proyecto | Carpeta | Resumen |`n|---|---|---|---|`n"
foreach ($r in $rows) { $md += "| $($r.fecha) | $($r.proj) | $($r.dir) | $(($r.resumen) -replace '\|','/') |`n" }
$md += "`n_Total: $($rows.Count) sesiones. Raices: $listaRaices . Actualizado: $((Get-Date).ToString('yyyy-MM-dd HH:mm'))._`n"
[IO.File]::WriteAllText((Join-Path $HERE "CLAUDE-SESSIONS.md"), $md, $utf8)

Write-Host "Registro actualizado: $($rows.Count) sesiones en $($roots.Count) raiz/raices ($listaRaices)."
