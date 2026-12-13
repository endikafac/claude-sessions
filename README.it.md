# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · **Italiano** · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

Una dashboard locale per [Claude Code](https://claude.com/claude-code): vedi cosa è aperto e **riprendi esattamente da dove avevi lasciato** dopo una finestra chiusa, un crash o un riavvio. Windows, macOS e Linux. Una piccola app Node.js: **nessuna dipendenza, nessun account, nulla lascia il tuo computer**.

![Claude Sessions](docs/img/dashboard-en.png)

## Perché usarla

- **Una scheda per cartella di progetto.** Sessioni aperte, cronologia delle conversazioni e nota di consegna nello stesso posto, dalla più recente alla più vecchia.
- **Ripresa esatta.** "Riprendi" esegue `claude --resume <id>` nella cartella giusta, così torni nella stessa conversazione e non solo nell’"ultima". Quelle terminate in modo anomalo sono segnate come **Interrotta**, con un pulsante per riprenderle tutte dopo un riavvio.
- **Vai a una sessione aperta** con un clic (Windows: la finestra; macOS: la scheda esatta di Terminal o iTerm; Linux/X11: la finestra).
- **Privata per progetto.** Legge solo file che Claude Code già conserva in `~/.claude`, ascolta solo su `127.0.0.1`, non invia nulla da nessuna parte e non ha dipendenze da verificare.
- **Niente da configurare.** Funziona al primo avvio e si chiude da sola poco dopo la sua finestra.
- Nove lingue, tema chiaro e scuro, utilizzabile con tastiera e screen reader, adattiva.

## Installazione

Richiede [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` o il gestore di pacchetti della tua distribuzione Linux). Con Chrome, Edge, Brave o Chromium si apre come finestra di applicazione; con un altro browser, in una scheda normale.

Provala senza installare nulla:

```
npx github:endikafac/claude-sessions
```

Oppure installa un collegamento (menu Start e Desktop, `~/Applications` o menu delle applicazioni):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** doppio clic su `install.bat`
- **macOS / Linux:** `./install.sh`

Eseguilo di nuovo quando vuoi per aggiornare. Non tocca mai `~/.claude/settings.json`. Facoltativo: indica le cartelle con note `LAST_SESSION.md` con `--roots "/percorso/a,/percorso/b"`.

## Uso

1. Apri **Claude Sessions**. I progetti con una sessione aperta vengono per primi.
2. **Vai a questa sessione** porta in primo piano il suo terminale. **Riprendi** riapre una conversazione passata. **Apri Claude Code** ne avvia una nella cartella, come scegli in alto: continua, scegli, nuova o nuova con consegna.
3. Cerca con `/`. Filtri: tutti, aperti, interrotti, oggi, questa settimana.
4. Manca qualcosa? Esegui `node app/launch.mjs --doctor` (mostra conteggi e percorsi, mai il testo delle conversazioni).

## Come funziona

`app/launch.mjs` avvia un piccolo server su `127.0.0.1` (porta casuale) e lo apre come finestra di applicazione; circa 45 secondi dopo la chiusura della finestra si spegne. I dati provengono da `~/.claude/sessions/*.json` (sessioni aperte), `~/.claude/projects/*/<id>.jsonl` (conversazioni) e `~/.claude/handoffs/*.md` (note). Rispetta `CLAUDE_CONFIG_DIR`.

## Privacy e sicurezza

Solo loopback, un token per avvio su ogni chiamata, controllo dell’intestazione Host, CSP rigorosa, limite di dimensione delle richieste, e apre solo cartelle, file e sessioni trovati dalla sua stessa scansione. Vedi [SECURITY.md](SECURITY.md).

## Limiti onesti e cosa si fa al riguardo

- **Claude Code elimina le conversazioni vecchie** dopo circa 30 giorni per impostazione predefinita (`cleanupPeriodDays` in `~/.claude/settings.json`). Aumentalo se vuoi uno storico più lungo; l’app mostra solo ciò che esiste ancora.
- **Richiede Node.js 18+.** Comandi di installazione di una riga sopra, oppure eseguila con `npx` senza installare nulla.
- **Si basa su file che Claude Code scrive in `~/.claude`**, che non sono un’API pubblica e possono cambiare. La lettura è difensiva (le voci rotte vengono saltate), coperta da test, e `--doctor` mostra cosa trova.
- **Portare in primo piano una finestra** non è possibile su Wayland, e macOS chiede il permesso di Automazione la prima volta. L’app te lo dice invece di fallire in silenzio.
- **Sono elencate solo le conversazioni di questo computer.** Ogni computer ha la sua lista.
- Non affiliata ad Anthropic. "Claude" e "Claude Code" sono marchi del rispettivo proprietario.

## Facoltativo: consegna centrale

Tiene le note di sessione fuori dalle cartelle dei progetti: un hook `SessionStart` carica `~/.claude/handoffs/<cartella>.md` e `/contexto` lo scrive. Un comando, sicuro da ripetere, con backup:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuire e licenza

Vedi [CONTRIBUTING.md](CONTRIBUTING.md). Test: `cd app && node --test` (la CI usa Windows, macOS e Linux, Node 18 e 22). Disinstallare: `node app/install.mjs --uninstall` (`--purge` elimina anche le impostazioni). Licenza: [MIT](LICENSE).
