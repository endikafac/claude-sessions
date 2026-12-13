# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · **Català** · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

Un tauler local per a [Claude Code](https://claude.com/claude-code): mira què tens obert i **represa just on ho vas deixar** després de tancar una finestra, una caiguda o un reinici. Windows, macOS i Linux. Una app petita en Node.js: **sense dependències, sense comptes, res no surt del teu equip**.

![Claude Sessions](docs/img/dashboard-en.png)

## Per què fer-lo servir

- **Una targeta per carpeta de projecte.** Sessions obertes, historial de converses i nota de relleu al mateix lloc, de la més recent a la més antiga.
- **Represa exacta.** "Represa" executa `claude --resume <id>` a la carpeta correcta, així tornes a la mateixa conversa i no només a "l’última". Les que han acabat de manera anormal surten com a **Interrompuda**, amb un botó per reprendre-les totes després d’un reinici.
- **Anar a una sessió oberta** amb un clic (Windows: la finestra; macOS: la pestanya exacta de Terminal o iTerm; Linux/X11: la finestra).
- **Privat per disseny.** Només llegeix fitxers que Claude Code ja desa a `~/.claude`, escolta únicament a `127.0.0.1`, no envia res enlloc i no té dependències per auditar.
- **Res per configurar.** Funciona a la primera i es tanca sol poc després de tancar-ne la finestra.
- Nou idiomes, tema clar i fosc, usable amb teclat i lector de pantalla, adaptable.

## Instal·lació

Necessita [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` o el gestor de paquets del teu Linux). Amb Chrome, Edge, Brave o Chromium s’obre com a finestra d’aplicació; amb un altre navegador, en una pestanya normal.

Prova’l sense instal·lar res:

```
npx github:endikafac/claude-sessions
```

O instal·la un accés (menú Inici i Escriptori, `~/Applications` o el menú d’aplicacions):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** doble clic a `install.bat`
- **macOS / Linux:** `./install.sh`

Executa’l de nou quan vulguis per actualitzar. Mai no toca `~/.claude/settings.json`. Opcional: indica carpetes amb notes `LAST_SESSION.md` amb `--roots "/ruta/a,/ruta/b"`.

## Ús

1. Obre **Claude Sessions**. Els projectes amb una sessió oberta surten primer.
2. **Anar a aquesta sessió** posa el seu terminal al davant. **Represa** reobre una conversa passada. **Obre Claude Code** n’inicia una a la carpeta, segons triïs a dalt: continua, tria, nova o nova amb relleu.
3. Cerca amb `/`. Filtres: tots, oberts, interromputs, avui, aquesta setmana.
4. Falta alguna cosa? Executa `node app/launch.mjs --doctor` (mostra recomptes i rutes, mai text de converses).

## Com funciona

`app/launch.mjs` arrenca un servidor mínim a `127.0.0.1` (port aleatori) i l’obre com a finestra d’aplicació; uns 45 segons després de tancar la finestra s’apaga. Les dades surten de `~/.claude/sessions/*.json` (sessions obertes), `~/.claude/projects/*/<id>.jsonl` (converses) i `~/.claude/handoffs/*.md` (notes). Respecta `CLAUDE_CONFIG_DIR`.

## Privadesa i seguretat

Només bucle local, un token per arrencada a cada crida, comprovació de la capçalera Host, CSP estricta, límit de mida de petició, i només obre carpetes, fitxers i sessions que el seu propi escaneig ha trobat. Vegeu [SECURITY.md](SECURITY.md).

## Límits honestos i què s’hi fa

- **Claude Code esborra les converses antigues** passats uns 30 dies per defecte (`cleanupPeriodDays` a `~/.claude/settings.json`). Puja’l si vols més historial; aquesta app només mostra el que encara existeix.
- **Necessita Node.js 18+.** Ordres d’instal·lació d’una línia a dalt, o executa’l amb `npx` sense instal·lar res.
- **Depèn de fitxers que Claude Code escriu a `~/.claude`**, que no són una API pública i poden canviar. La lectura és defensiva (les entrades trencades se salten), està coberta per proves i `--doctor` mostra el que troba.
- **Posar una finestra al davant** no és possible a Wayland, i macOS demana permís d’Automatització la primera vegada. L’app t’ho diu en lloc de fallar en silenci.
- **Només surten les converses d’aquest equip.** Cada ordinador té la seva llista.
- Sense relació amb Anthropic. "Claude" i "Claude Code" són marques del seu propietari.

## Opcional: relleu central

Treu les notes de sessió de les teves carpetes de projecte: un hook `SessionStart` carrega `~/.claude/handoffs/<carpeta>.md` i `/contexto` l’escriu. Una ordre, segura de repetir, amb còpies de seguretat:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuir i llicència

Vegeu [CONTRIBUTING.md](CONTRIBUTING.md). Proves: `cd app && node --test` (el CI fa servir Windows, macOS i Linux, Node 18 i 22). Desinstal·lar: `node app/install.mjs --uninstall` (`--purge` esborra també els ajustos). Llicència: [MIT](LICENSE).
