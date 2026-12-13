# live-sessions.ps1: lista las sesiones de Claude Code abiertas ahora mismo.
# Fuente: ~/.claude/sessions/<pid>.json (lo escribe Claude Code); se descartan los
# ficheros huerfanos comprobando que el PID siga vivo y que su hora de inicio coincida.
# Salida: claude-live.json junto a este script (JSON array, UTF-8 sin BOM).
$ErrorActionPreference = "SilentlyContinue"
$out  = Join-Path $PSScriptRoot "claude-live.json"
$dir  = Join-Path $env:USERPROFILE ".claude\sessions"
$epoch = [datetime]'1970-01-01T00:00:00Z'
$rows = @()
foreach ($f in Get-ChildItem -LiteralPath $dir -Filter *.json -File) {
  try { $s = Get-Content -LiteralPath $f.FullName -Raw -Encoding UTF8 | ConvertFrom-Json } catch { continue }
  if (-not $s.pid -or -not $s.cwd) { continue }
  $p = Get-Process -Id ([int]$s.pid)
  if (-not $p) { continue }
  # Reutilizacion de PID: si la hora de inicio del proceso difiere mucho de startedAt, no es la misma sesion.
  if ($s.startedAt) {
    $st = $epoch.AddMilliseconds([double]$s.startedAt).ToLocalTime()
    if ([math]::Abs(($p.StartTime - $st).TotalMinutes) -gt 10) { continue }
  }
  $upd = if ($s.updatedAt) { $epoch.AddMilliseconds([double]$s.updatedAt).ToLocalTime() } else { $p.StartTime }
  $rows += [pscustomobject]@{
    pid = [int]$s.pid; sessionId = $s.sessionId; dir = $s.cwd; proj = (Split-Path $s.cwd -Leaf)
    name = $s.name; status = $s.status; kind = $s.kind
    started = $p.StartTime.ToString("yyyy-MM-dd HH:mm"); updated = $upd.ToString("yyyy-MM-dd HH:mm")
  }
}
$rows = @($rows | Sort-Object updated -Descending)
$json = if ($rows.Count) { ConvertTo-Json -InputObject $rows -Compress } else { "[]" }
[IO.File]::WriteAllText($out, $json, (New-Object System.Text.UTF8Encoding($false)))
