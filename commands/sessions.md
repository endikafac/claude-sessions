---
description: Abre el dashboard de sesiones de Claude Code (ventana visual)
---
Abre el panel visual de sesiones ejecutando el HTA desplegado:

`cmd /c start "" mshta "%LOCALAPPDATA%\claude-sessions\dashboard.hta"`

Si no existe todavia, primero despliegalo ejecutando `install.ps1` de este plugin
(`powershell -ExecutionPolicy Bypass -File "${CLAUDE_PLUGIN_ROOT}/install.ps1" -Quiet -NoHook`)
y luego abre el HTA.
