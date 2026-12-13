# focus-session.ps1 -SessionPid N: trae al frente la ventana del terminal que aloja esa sesion.
# Sube por los procesos padre hasta encontrar uno con ventana. Con Windows Terminal
# se enfoca la ventana (no se puede elegir la pestana desde fuera).
param([Parameter(Mandatory)][int]$SessionPid)
Add-Type @"
using System; using System.Runtime.InteropServices;
public class W { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h,int c);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h); }
"@
$id = $SessionPid
for ($i = 0; $i -lt 8 -and $id; $i++) {
  $p = Get-Process -Id $id -ErrorAction SilentlyContinue
  if ($p -and $p.MainWindowHandle -ne 0) {
    if ([W]::IsIconic($p.MainWindowHandle)) { [void][W]::ShowWindow($p.MainWindowHandle, 9) }
    [void][W]::SetForegroundWindow($p.MainWindowHandle); exit 0
  }
  $id = (Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue).ParentProcessId
}
exit 1
