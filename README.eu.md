# Claude Sessions

[English](README.md) · [Español](README.es.md) · **Euskara** · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

[Claude Code](https://claude.com/claude-code)-rako panel lokala: ikusi zer duzun irekita eta **jarraitu utzi zenuen tokitik** leiho bat itxi, kraskadura bat edo berrabiarazte baten ondoren. Windows, macOS eta Linux. Node.js aplikazio txiki bat: **mendekotasunik gabe, konturik gabe, ezer ez da zure ekipotik ateratzen**.

![Claude Sessions](docs/img/dashboard-en.png)

## Zergatik erabili

- **Txartel bat proiektuko karpeta bakoitzeko.** Saio irekiak, iraganeko elkarrizketen kronologia eta oharra toki berean, berrienetik zaharrenera.
- **Zehatz-mehatz jarraitu.** "Jarraitu"-k `claude --resume <id>` exekutatzen du karpeta egokian, beraz elkarrizketa berera itzultzen zara, ez soilik "azkenera". Modu anormalean amaitutakoak **Eten da** bezala agertzen dira, berrabiarazi ondoren guztiak jarraitzeko botoi batekin.
- **Joan saio ireki batera** klik batekin (Windows: leihora; macOS: Terminal edo iTerm-eko fitxa zehatzera; Linux/X11: leihora).
- **Pribatua diseinuz.** Claude Code-k `~/.claude`-n gordetzen dituen fitxategiak bakarrik irakurtzen ditu, `127.0.0.1`-en bakarrik entzuten du, ez du ezer inora bidaltzen eta ez du auditatzeko mendekotasunik.
- **Ez dago ezer konfiguratzeko.** Lehen aldiz funtzionatzen du eta leihoa itxi eta handik gutxira bere kabuz ixten da.
- Bederatzi hizkuntza, gai argia eta iluna, teklatuarekin eta pantaila-irakurgailuarekin erabilgarria, moldagarria.

## Instalazioa

[Node.js 18+](https://nodejs.org) behar du (`winget install OpenJS.NodeJS.LTS`, `brew install node` edo zure Linux-eko pakete-kudeatzailea). Chrome, Edge, Brave edo Chromium-ekin aplikazio-leiho gisa irekitzen da; beste nabigatzaile batekin, ohiko fitxa batean.

Probatu ezer instalatu gabe:

```
npx github:endikafac/claude-sessions
```

Edo instalatu sarbide bat (Hasiera menua eta mahaigaina, `~/Applications` edo aplikazioen menua):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** egin klik bikoitza `install.bat`-en
- **macOS / Linux:** `./install.sh`

Exekutatu berriro nahi duzunean eguneratzeko. Ez dio inoiz `~/.claude/settings.json`-i ukitzen. Aukerakoa: adierazi `LAST_SESSION.md` oharrak dituzten karpetak `--roots "/bidea/a,/bidea/b"` erabiliz.

## Erabilera

1. Ireki **Claude Sessions**. Saio irekia duten proiektuak lehenengo ateratzen dira.
2. **Joan saio honetara**-k bere terminala aurrean jartzen du. **Jarraitu**-k iraganeko elkarrizketa bat berriro irekitzen du. **Ireki Claude Code**-k karpetan bat hasten du, goian aukeratzen duzunaren arabera: jarraitu, aukeratu, berria edo berria oharrarekin.
3. Bilatu `/` teklarekin. Iragazkiak: denak, irekiak, etenak, gaur, aste honetan.
4. Zerbait falta da? Exekutatu `node app/launch.mjs --doctor` (zenbaketak eta bideak erakusten ditu, inoiz ez elkarrizketen testua).

## Nola funtzionatzen du

`app/launch.mjs`-k zerbitzari txiki bat abiarazten du `127.0.0.1`-en (ausazko portua) eta aplikazio-leiho gisa irekitzen du; leihoa itxi eta 45 segundo inguru geroago ixten da. Datuak hemendik datoz: `~/.claude/sessions/*.json` (saio irekiak), `~/.claude/projects/*/<id>.jsonl` (elkarrizketak) eta `~/.claude/handoffs/*.md` (oharrak). `CLAUDE_CONFIG_DIR` errespetatzen du.

## Pribatutasuna eta segurtasuna

Loopback soilik, abiarazte bakoitzeko token bat API dei guztietan, Host goiburuaren egiaztapena, CSP zorrotza, eskaeren tamaina-muga, eta bere eskaneatzeak aurkitutako karpetak, fitxategiak eta saioak soilik irekitzen ditu. Ikusi [SECURITY.md](SECURITY.md).

## Muga zintzoak eta horiei buruz egiten dena

- **Claude Code-k elkarrizketa zaharrak ezabatzen ditu** lehenespenez 30 egun inguru igaro ondoren (`cleanupPeriodDays`, `~/.claude/settings.json`-en). Handiagotu historia luzeagoa nahi baduzu; aplikazio honek oraindik dagoena soilik erakusten du.
- **Node.js 18+ behar du.** Goian instalatzeko lerro bakarreko komandoak, edo exekutatu `npx`-ekin ezer instalatu gabe.
- **Claude Code-k `~/.claude`-n idazten dituen fitxategietan oinarritzen da**, API publikoa ez direnak eta alda daitezkeenak. Irakurketa defentsiboa da (hondatutako sarrerak saltatzen dira), probek estaltzen dute eta `--doctor`-ek aurkitzen duena erakusten du.
- **Leiho bat aurrean jartzea** ezinezkoa da Wayland-en, eta macOS-ek Automatizazio baimena eskatzen du lehen aldian. Aplikazioak esaten dizu, isilean huts egin beharrean.
- **Ekipo honetako elkarrizketak soilik** agertzen dira. Ordenagailu bakoitzak bere zerrenda du.
- Ez dago Anthropic-ekin lotuta. "Claude" eta "Claude Code" beren jabearen markak dira.

## Aukerakoa: ohar zentralen konfigurazioa

Saioko oharrak zure proiektuko karpetetatik kanpo mantentzen ditu: `SessionStart` hook batek `~/.claude/handoffs/<karpeta>.md` kargatzen du eta `/contexto`-k idazten du. Komando bat, errepikatzeko segurua, babeskopiekin:

```
node claude-setup/install-claude-setup.mjs
```

## Ekarpenak eta lizentzia

Ikusi [CONTRIBUTING.md](CONTRIBUTING.md). Probak: `cd app && node --test` (CI-k Windows, macOS eta Linux erabiltzen ditu, Node 18 eta 22). Desinstalatu: `node app/install.mjs --uninstall` (`--purge`-k ezarpenak ere ezabatzen ditu). Lizentzia: [MIT](LICENSE).
