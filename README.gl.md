# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · **Galego** · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

Un panel local para [Claude Code](https://claude.com/claude-code): mira que tes aberto e **retoma xusto onde o deixaches** tras pechar unha xanela, unha caída ou un reinicio. Windows, macOS e Linux. Unha app pequena en Node.js: **sen dependencias, sen contas, nada sae do teu equipo**.

![Claude Sessions](docs/img/dashboard-en.png)

## Por que usalo

- **Unha tarxeta por cartafol de proxecto.** Sesións abertas, historial de conversas e nota de relevo no mesmo sitio, da máis recente á máis antiga.
- **Retomar exactamente.** "Retomar" executa `claude --resume <id>` no cartafol correcto, así volves á mesma conversa e non só á "última". As que rematan de forma anormal saen como **Interrompida**, cun botón para retomalas todas tras un reinicio.
- **Ir a unha sesión aberta** cun clic (Windows: a xanela; macOS: a lapela exacta de Terminal ou iTerm; Linux/X11: a xanela).
- **Privado por deseño.** Só le ficheiros que Claude Code xa garda en `~/.claude`, escoita unicamente en `127.0.0.1`, non envía nada a ningures e non ten dependencias que auditar.
- **Nada que configurar.** Funciona á primeira e péchase só pouco despois de pechar a súa xanela.
- Nove idiomas, tema claro e escuro, usable con teclado e lector de pantalla, adaptable.

## Instalación

Precisa [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` ou o xestor de paquetes do teu Linux). Con Chrome, Edge, Brave ou Chromium ábrese como xanela de aplicación; con outro navegador, nunha lapela normal.

Próbao sen instalar nada:

```
npx github:endikafac/claude-sessions
```

Ou instala un acceso (menú Inicio e Escritorio, `~/Applications` ou o menú de aplicacións):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** dobre clic en `install.bat`
- **macOS / Linux:** `./install.sh`

Execútao de novo cando queiras para actualizar. Nunca toca `~/.claude/settings.json`. Opcional: indica cartafoles con notas `LAST_SESSION.md` con `--roots "/ruta/a,/ruta/b"`.

## Uso

1. Abre **Claude Sessions**. Os proxectos cunha sesión aberta saen primeiro.
2. **Ir a esta sesión** pon o seu terminal por diante. **Retomar** reabre unha conversa pasada. **Abrir Claude Code** inicia unha no cartafol, segundo escollas arriba: continuar, escoller, nova ou nova con relevo.
3. Busca con `/`. Filtros: todos, abertos, interrompidos, hoxe, esta semana.
4. Falta algo? Executa `node app/launch.mjs --doctor` (amosa contas e rutas, nunca texto de conversas).

## Como funciona

`app/launch.mjs` arranca un servidor mínimo en `127.0.0.1` (porto aleatorio) e ábreo como xanela de aplicación; uns 45 segundos despois de pechar a xanela apágase. Os datos saen de `~/.claude/sessions/*.json` (sesións abertas), `~/.claude/projects/*/<id>.jsonl` (conversas) e `~/.claude/handoffs/*.md` (notas). Respecta `CLAUDE_CONFIG_DIR`.

## Privacidade e seguridade

Só bucle local, un token por arranque en cada chamada, comprobación da cabeceira Host, CSP estrita, límite de tamaño de petición, e só abre cartafoles, ficheiros e sesións que o seu propio escaneo atopou. Ver [SECURITY.md](SECURITY.md).

## Límites honestos e que se fai ao respecto

- **Claude Code borra as conversas antigas** pasados uns 30 días por defecto (`cleanupPeriodDays` en `~/.claude/settings.json`). Sube o valor se queres máis historial; esta app só amosa o que aínda existe.
- **Precisa Node.js 18+.** Comandos de instalación dunha liña arriba, ou execútao con `npx` sen instalar nada.
- **Depende de ficheiros que Claude Code escribe en `~/.claude`**, que non son unha API pública e poden cambiar. A lectura é defensiva (as entradas rotas sáltanse), está cuberta por probas e `--doctor` amosa o que atopa.
- **Poñer unha xanela por diante** non é posible en Wayland, e macOS pide permiso de Automatización a primeira vez. A app dío en vez de fallar en silencio.
- **Só saen as conversas deste equipo.** Cada ordenador ten a súa lista.
- Sen relación con Anthropic. "Claude" e "Claude Code" son marcas do seu propietario.

## Opcional: relevo central

Saca as notas de sesión dos teus cartafoles de proxecto: un hook `SessionStart` carga `~/.claude/handoffs/<cartafol>.md` e `/contexto` escríbeo. Un comando, seguro de repetir, con copias de seguridade:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuír e licenza

Ver [CONTRIBUTING.md](CONTRIBUTING.md). Probas: `cd app && node --test` (o CI usa Windows, macOS e Linux, Node 18 e 22). Desinstalar: `node app/install.mjs --uninstall` (`--purge` borra tamén os axustes). Licenza: [MIT](LICENSE).
