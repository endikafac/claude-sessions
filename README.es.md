#> **Versión 2.0:** app local para Windows, macOS y Linux con "Abiertas ahora" y "Retoma lo que estabas haciendo". Instalación y detalles actualizados en [README.md](README.md) (inglés); lo de abajo describe la versión HTA anterior.

 Panel de Sesiones de Claude

**Idiomas:** [English](README.md) · **Español (este fichero)** · [Français](README.fr.md)

Panel visual (HTA de Windows) para ver **todas tus últimas sesiones de Claude Code** y volver a
cualquiera con un clic: abrir Claude Code en su carpeta, abrir la carpeta, o abrir su
`LAST_SESSION.md`. Ordenado de más reciente a más antiguo, con **buscador**, **paginación** e
idiomas **ES/EN/FR**.

Funciona por sí solo (no necesita el MCP). Autocontenido y portable.

![docs/img/dashboard-es.png](docs/img/dashboard-es.png)

---

## Inicio rápido (Windows)

**Opción A, un comando:** `git clone https://github.com/endikafac/claude-sessions && cd claude-sessions && install.bat`

**Opción B, con Claude Code.** Pégale esto:

> Clona https://github.com/endikafac/claude-sessions en mi carpeta de proyectos, lee su README, ejecuta install.bat, edita %LOCALAPPDATA%claude-sessionsconfig.json para que "roots" apunte a mis carpetas de proyectos y abre el acceso "Claude Sessions". Enséñame lo que cambias antes de terminar.

Sin git: descarga el ZIP (Code > Download ZIP), descomprime y doble clic en `install.bat`.

## Qué contiene

| Fichero | Para qué |
|---|---|
| `dashboard.hta` | El panel (interfaz). |
| `scan-sessions.ps1` | Escáner (PowerShell, sin Node) que construye el registro a partir de los `LAST_SESSION.md`. |
| `claude-sessions.ico` | Icono. |
| `install.ps1` / `install.bat` | Instalador (despliega la app, crea accesos, añade el hook, primer escaneo). `install.bat` = doble clic. |
| `uninstall.ps1` / `uninstall.bat` | Desinstalador (quita accesos, el hook y la carpeta de runtime). |
| `.claude-plugin/` | Manifiesto de plugin + marketplace (opcional, para distribuir como plugin). |
| `commands/`, `hooks/` | Comando y hooks del plugin. |

## Cómo funciona

- **Dos carpetas (una sola fuente de verdad):**
  - **Fuente** (este repo, git / plugin): solo código.
  - **Runtime por usuario:** `%LOCALAPPDATA%\claude-sessions` — la app desplegada + el registro
    generado (`claude-sessions.jsonl`, `CLAUDE-SESSIONS.md`, `config.json`, `.sessions-lang`).
- **Cada `LAST_SESSION.md` se queda en la raíz de su proyecto** — es la fuente que el escáner agrega.
- `scan-sessions.ps1` escanea **una o varias raíces de proyectos** (por defecto: la carpeta que
  contiene a este repo; se puede cambiar con un argumento, `CLAUDE_SESSIONS_ROOT` o `config.json`).
  Los proyectos no tienen por qué estar todos en la misma unidad. Una raíz que no esté accesible
  (una unidad de red desconectada, un disco en la nube sin montar) se omite con un aviso; si no
  hay ninguna accesible, el registro se deja como estaba en vez de vaciarse.
- `dashboard.hta` lee ese registro desde su propia carpeta, así que funciona allá donde se despliegue.
- Un hook `SessionEnd` refresca el registro al terminar una sesión.
- Si **aún no hay sesiones**, el panel se abre igualmente y explica cómo crear una.

## Requisitos

- **Solo Windows** — todo lo que necesita (HTA / `mshta`, PowerShell) ya viene incluido. **Sin Node ni instalaciones extra.**
- **CLI de Claude Code** (`claude` en el PATH) para el botón "Abrir Claude Code" (el resto del panel funciona sin él).
- **MarkText** (opcional) para abrir los `.md` con formato; si no está, usa el Bloc de notas.
  Se autodetecta en `%LOCALAPPDATA%\Programs\marktext\marktext.exe`.

## Instalar en un ordenador nuevo

1. Copia esta carpeta (o `git clone`) donde quieras, p. ej. `C:\PSProjects\claude-sessions`.
2. Ejecuta el instalador (cualquiera de estas):
   - **Doble clic en `install.bat`** (lo más fácil), o
   - Clic derecho en `install.ps1` → **Ejecutar con PowerShell**, o
   - `powershell -ExecutionPolicy Bypass -File install.ps1`
   - Raíz de proyectos opcional: `-ProjectsRoot "C:\tus\proyectos"`. Admite varias:
     `-ProjectsRoot "C:\tus\proyectos","D:\mas\proyectos"`.
3. Abre **"Claude Sessions"** desde el Escritorio o el menú Inicio. Para anclarlo: clic derecho en el
   acceso → **Anclar a la barra de tareas**.

El instalador es idempotente, hace copia de seguridad de tu `settings.json` antes de tocarlo y no
duplica accesos ni hooks.

## Configuración (`%LOCALAPPDATA%\claude-sessions\config.json`)

```json
{
  "roots": ["C:\\PSProjects", "G:\\Mi unidad\\Proyectos"],
  "exclude": ["\\_backup\\", "\\instantanea\\"]
}
```

- **`roots`**: todas las carpetas a escanear, hasta 4 niveles de profundidad. El formato antiguo de
  una sola raíz (`"root": "C:\\PSProjects"`) se sigue leyendo, así que las instalaciones existentes
  no se rompen.
- **`exclude`**: opcional. Deja fuera del registro cualquier `LAST_SESSION.md` cuya ruta contenga
  uno de esos fragmentos. Sirve para las copias congeladas (una instantánea de migración, un
  backup): contienen proyectos enteros con su propio `LAST_SESSION.md` y si no saldrían duplicados,
  apuntando a una carpeta muerta en vez de al proyecto vivo.

Este fichero se escribe **sin BOM**. `Set-Content -Encoding UTF8` lo añade en PowerShell 5.1.

## Actualizar

Para una versión nueva: **doble clic en `update.bat`** (hace `git pull` y vuelve a desplegar). ¿Sin git? Descarga el repo otra vez (Code → Download ZIP) y ejecuta `install.bat`. La versión instalada aparece en el pie del panel.

## Desinstalar

Ejecuta `uninstall.bat` (doble clic) o `powershell -ExecutionPolicy Bypass -File uninstall.ps1`. Quita
los accesos, el hook `SessionEnd` (con copia de `settings.json`) y la carpeta de runtime
`%LOCALAPPDATA%\claude-sessions`. El repo fuente y los `LAST_SESSION.md` de tus proyectos no se tocan.

## Cómo generar una sesión (`LAST_SESSION.md`)

En Claude Code, ejecuta `/save-session` (guarda `LAST_SESSION.md`; el registro se refresca al cerrar la sesión).
También puedes crear un `LAST_SESSION.md` a mano en la raíz de un proyecto. Luego
pulsa **Actualizar** en el panel.

## Usar como plugin de Claude Code (opcional)

Este repo es también un plugin (marketplace propio). Para activarlo, añade el marketplace y habilita
el plugin `claude-sessions`; su hook `SessionStart` despliega la app y el hook `SessionEnd` refresca
el registro. Ver `.claude-plugin/marketplace.json`.
