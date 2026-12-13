# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · **Français** · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md)

Un tableau de bord local pour [Claude Code](https://claude.com/claude-code) : voyez ce qui est ouvert et **reprenez exactement où vous en étiez** après une fenêtre fermée, un plantage ou un redémarrage. Windows, macOS et Linux. Une petite application Node.js : **sans dépendances, sans compte, rien ne quitte votre machine**.

![Claude Sessions](docs/img/dashboard-en.png)

## Pourquoi l’utiliser

- **Une carte par dossier de projet.** Sessions ouvertes, historique des conversations et note de relais au même endroit, de la plus récente à la plus ancienne.
- **Reprise exacte.** « Reprendre » exécute `claude --resume <id>` dans le bon dossier : vous retrouvez la même conversation, pas seulement « la dernière ». Celles qui se sont terminées anormalement sont marquées **Interrompue**, avec un bouton pour toutes les reprendre après un redémarrage.
- **Aller à une session ouverte** en un clic (Windows : la fenêtre ; macOS : l’onglet exact de Terminal ou iTerm ; Linux/X11 : la fenêtre).
- **Privé par conception.** Il ne lit que des fichiers que Claude Code conserve déjà dans `~/.claude`, n’écoute que sur `127.0.0.1`, n’envoie rien nulle part et n’a aucune dépendance à auditer.
- **Rien à configurer.** Il fonctionne dès le premier lancement et se ferme tout seul peu après la fenêtre.
- Neuf langues, thème clair et sombre, utilisable au clavier et avec un lecteur d’écran, adaptatif.

## Installation

Nécessite [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` ou le gestionnaire de paquets de votre Linux). Avec Chrome, Edge, Brave ou Chromium, il s’ouvre comme fenêtre d’application ; avec un autre navigateur, dans un onglet normal.

Essayez-le sans rien installer :

```
npx github:endikafac/claude-sessions
```

Ou installez un lanceur (menu Démarrer et Bureau, `~/Applications` ou menu des applications) :

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows :** double-clic sur `install.bat`
- **macOS / Linux :** `./install.sh`

Relancez-le quand vous voulez pour mettre à jour. Il ne touche jamais à `~/.claude/settings.json`. Facultatif : indiquez les dossiers contenant des notes `LAST_SESSION.md` avec `--roots "/chemin/a,/chemin/b"`.

## Utilisation

1. Ouvrez **Claude Sessions**. Les projets avec une session ouverte viennent en premier.
2. **Aller à cette session** met son terminal au premier plan. **Reprendre** rouvre une conversation passée. **Ouvrir Claude Code** en démarre une dans le dossier, selon votre choix en haut : continuer, choisir, nouvelle ou nouvelle avec relais.
3. Recherche avec `/`. Filtres : tous, ouverts, interrompus, aujourd’hui, cette semaine.
4. Il manque quelque chose ? Lancez `node app/launch.mjs --doctor` (il affiche des comptes et des chemins, jamais le texte des conversations).

## Fonctionnement

`app/launch.mjs` démarre un petit serveur sur `127.0.0.1` (port aléatoire) et l’ouvre comme fenêtre d’application ; il s’arrête environ 45 secondes après la fermeture de la fenêtre. Les données viennent de `~/.claude/sessions/*.json` (sessions ouvertes), `~/.claude/projects/*/<id>.jsonl` (conversations) et `~/.claude/handoffs/*.md` (notes). `CLAUDE_CONFIG_DIR` est respecté.

## Confidentialité et sécurité

Boucle locale uniquement, un jeton par lancement sur chaque appel, vérification de l’en-tête Host, CSP stricte, taille de requête limitée, et il n’ouvre que des dossiers, fichiers et sessions trouvés par son propre scan. Voir [SECURITY.md](SECURITY.md).

## Limites honnêtes et ce qui est fait

- **Claude Code supprime les anciennes conversations** après environ 30 jours par défaut (`cleanupPeriodDays` dans `~/.claude/settings.json`). Augmentez cette valeur pour un historique plus long ; l’application n’affiche que ce qui existe encore.
- **Nécessite Node.js 18+.** Commandes d’installation en une ligne ci-dessus, ou lancez-le avec `npx` sans rien installer.
- **Il s’appuie sur des fichiers que Claude Code écrit dans `~/.claude`**, qui ne sont pas une API publique et peuvent changer. La lecture est défensive (les entrées cassées sont ignorées), couverte par des tests, et `--doctor` montre ce qui est trouvé.
- **Mettre une fenêtre au premier plan** est impossible sous Wayland, et macOS demande l’autorisation Automatisation la première fois. L’application vous le dit au lieu d’échouer en silence.
- **Seules les conversations de cette machine** sont listées. Chaque ordinateur a sa liste.
- Sans lien avec Anthropic. « Claude » et « Claude Code » sont des marques de leur propriétaire.

## Facultatif : relais central

Sort les notes de session de vos dossiers de projet : un hook `SessionStart` charge `~/.claude/handoffs/<dossier>.md` et `/contexto` l’écrit. Une commande, sans risque à relancer, avec sauvegardes :

```
node claude-setup/install-claude-setup.mjs
```

## Contribuer et licence

Voir [CONTRIBUTING.md](CONTRIBUTING.md). Tests : `cd app && node --test` (la CI utilise Windows, macOS et Linux, Node 18 et 22). Désinstaller : `node app/install.mjs --uninstall` (`--purge` supprime aussi les réglages). Licence : [MIT](LICENSE).
