# Claude Sessions

[English](README.md) · **Español** · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

Un panel local para [Claude Code](https://claude.com/claude-code): ve qué tienes abierto y **retoma justo donde lo dejaste** tras cerrar una ventana, una caída o un reinicio. Windows, macOS y Linux. Una app pequeña en Node.js: **sin dependencias, sin cuentas, nada sale de tu equipo**.

![Claude Sessions](docs/img/dashboard-es.png)

## Por qué usarlo

- **Una tarjeta por carpeta de proyecto.** Sesiones abiertas, historial de conversaciones y nota de relevo en el mismo sitio, de más reciente a más antigua.
- **Retomar exactamente.** "Retomar" ejecuta `claude --resume <id>` en la carpeta correcta, así vuelves a la misma conversación y no solo a "la última". Las que terminaron de forma anormal salen como **Interrumpida**, con un botón para retomarlas todas tras un reinicio.
- **Ir a una sesión abierta** con un clic (Windows: la ventana; macOS: la pestaña exacta de Terminal o iTerm; Linux/X11: la ventana).
- **Privado por diseño.** Solo lee ficheros que Claude Code ya guarda en `~/.claude`, escucha únicamente en `127.0.0.1`, no envía nada a ninguna parte y no tiene dependencias que auditar.
- **Nada que configurar.** Funciona a la primera y se cierra solo poco después de cerrar su ventana.
- Nueve idiomas, tema claro y oscuro, usable con teclado y lector de pantalla, adaptable.

## Instalación

Necesita [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` o el gestor de paquetes de tu Linux). Con Chrome, Edge, Brave o Chromium se abre como ventana de aplicación; con otro navegador, en una pestaña normal.

Pruébalo sin instalar nada:

```
npx github:endikafac/claude-sessions
```

O instala un acceso (menú Inicio y Escritorio, `~/Applications` o el menú de aplicaciones):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** doble clic en `install.bat`
- **macOS / Linux:** `./install.sh`

Ejecútalo de nuevo cuando quieras para actualizar. Nunca toca `~/.claude/settings.json`. Opcional: indica carpetas con notas `LAST_SESSION.md` con `--roots "/ruta/a,/ruta/b"`.

## Uso

1. Abre **Claude Sessions**. Los proyectos con una sesión abierta salen primero.
2. **Ir a esta sesión** enfoca su terminal. **Retomar** reabre una conversación pasada. **Abrir Claude Code** inicia una en la carpeta, según elijas arriba: continuar, elegir, nueva o nueva con relevo.
3. Busca con `/`. Filtros: todos, abiertos, interrumpidos, hoy, esta semana.
4. ¿Falta algo? Ejecuta `node app/launch.mjs --doctor` (muestra recuentos y rutas, nunca texto de conversaciones).

## Cómo funciona

`app/launch.mjs` arranca un servidor mínimo en `127.0.0.1` (puerto aleatorio) y lo abre como ventana de aplicación; unos 45 segundos después de cerrar la ventana se apaga. Los datos salen de `~/.claude/sessions/*.json` (sesiones abiertas), `~/.claude/projects/*/<id>.jsonl` (conversaciones) y `~/.claude/handoffs/*.md` (notas). Respeta `CLAUDE_CONFIG_DIR`.

## Privacidad y seguridad

Solo bucle local, token por arranque en cada llamada, comprobación de la cabecera Host, CSP estricta, límite de tamaño de petición, y solo abre carpetas, ficheros y sesiones que su propio escaneo ha encontrado. Ver [SECURITY.md](SECURITY.md).

## Límites honestos y qué se hace al respecto

- **Claude Code borra las conversaciones antiguas** pasados unos 30 días por defecto (`cleanupPeriodDays` en `~/.claude/settings.json`). Súbelo si quieres más historial; esta app solo muestra lo que aún existe.
- **Necesita Node.js 18+.** Comandos de instalación de una línea arriba, o ejecútalo con `npx` sin instalar nada.
- **Depende de ficheros que Claude Code escribe en `~/.claude`**, que no son una API pública y pueden cambiar. La lectura es defensiva (las entradas rotas se saltan), está cubierta por pruebas y `--doctor` muestra lo que encuentra.
- **Enfocar una ventana** no es posible en Wayland, y macOS pide permiso de Automatización la primera vez. La app te lo dice en vez de fallar en silencio.
- **Solo salen las conversaciones de este equipo.** Cada ordenador tiene su lista.
- Sin relación con Anthropic. "Claude" y "Claude Code" son marcas de su propietario.

## Opcional: relevo central

Saca las notas de sesión de tus carpetas de proyecto: un hook `SessionStart` carga `~/.claude/handoffs/<carpeta>.md` y `/contexto` lo escribe. Un comando, seguro de repetir, con copias de seguridad:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuir y licencia

Ver [CONTRIBUTING.md](CONTRIBUTING.md). Pruebas: `cd app && node --test` (el CI usa Windows, macOS y Linux, Node 18 y 22). Desinstalar: `node app/install.mjs --uninstall` (`--purge` borra también los ajustes). Licencia: [MIT](LICENSE).
