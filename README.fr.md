#> **Version 2.0 :** application locale pour Windows, macOS et Linux avec « Ouvertes maintenant » et « Reprenez où vous en étiez ». Installation et détails à jour dans [README.md](README.md) (anglais) ; ce qui suit décrit l’ancienne version HTA.

 Tableau de bord des sessions Claude

**Langues :** [English](README.md) · [Español](README.es.md) · **Français (ce fichier)**

Un tableau de bord visuel (HTA Windows) pour voir **toutes vos dernières sessions Claude Code** et
reprendre n'importe laquelle en un clic : ouvrir Claude Code dans son dossier, ouvrir le dossier, ou
ouvrir son `LAST_SESSION.md`. Trié du plus récent au plus ancien, avec **recherche**, **pagination**
et langues **ES/EN/FR**.

Fonctionne seul (le MCP n'est pas nécessaire). Autonome et portable.

![docs/img/dashboard-es.png](docs/img/dashboard-es.png)

---

## Contenu

| Fichier | Rôle |
|---|---|
| `dashboard.hta` | Le tableau de bord (interface). |
| `scan-sessions.ps1` | Scanner (PowerShell, sans Node) qui construit le registre à partir des `LAST_SESSION.md`. |
| `claude-sessions.ico` | Icône. |
| `install.ps1` / `install.bat` | Installateur (déploie l'app, crée les raccourcis, ajoute le hook, premier scan). `install.bat` = double-clic. |
| `uninstall.ps1` / `uninstall.bat` | Désinstallateur (supprime raccourcis, hook et dossier runtime). |
| `.claude-plugin/` | Manifeste de plugin + marketplace (optionnel, pour distribuer en plugin). |
| `commands/`, `hooks/` | Commande et hooks du plugin. |

## Fonctionnement

- **Deux dossiers (source unique de vérité) :**
  - **Source** (ce dépôt, git / plugin) : uniquement le code.
  - **Runtime par utilisateur :** `%LOCALAPPDATA%\claude-sessions` — l'app déployée + le registre
    généré (`claude-sessions.jsonl`, `CLAUDE-SESSIONS.md`, `config.json`, `.sessions-lang`).
- **Chaque `LAST_SESSION.md` reste à la racine de son projet** — c'est la source agrégée par le scanner.
- `scan-sessions.ps1` scanne **une ou plusieurs racines de projets** (par défaut : le dossier
  contenant ce dépôt ; modifiable via argument, `CLAUDE_SESSIONS_ROOT` ou `config.json`). Les
  projets n'ont pas à être tous sur le même disque. Une racine inaccessible (un partage réseau
  déconnecté, un disque cloud non monté) est ignorée avec un avertissement ; si aucune n'est
  accessible, le registre est laissé tel quel au lieu d'être vidé.
- `dashboard.hta` lit ce registre depuis son propre dossier, donc il fonctionne où qu'il soit déployé.
- Un hook `SessionEnd` rafraîchit le registre à la fin d'une session.
- S'il n'y a **pas encore de sessions**, le tableau de bord s'ouvre quand même et explique comment en créer une.

## Prérequis

- **Windows uniquement** — tout le nécessaire (HTA / `mshta`, PowerShell) est déjà inclus. **Sans Node ni installation supplémentaire.**
- **CLI Claude Code** (`claude` dans le PATH) pour le bouton « Ouvrir Claude Code » (le reste du tableau de bord fonctionne sans).
- **MarkText** (optionnel) pour ouvrir les `.md` avec mise en forme ; sinon, Bloc-notes. Détecté
  automatiquement dans `%LOCALAPPDATA%\Programs\marktext\marktext.exe`.

## Installer sur un nouvel ordinateur

1. Copiez ce dossier (ou `git clone`) où vous voulez, p. ex. `C:\PSProjects\claude-sessions`.
2. Lancez l'installateur (au choix) :
   - **Double-cliquez sur `install.bat`** (le plus simple), ou
   - Clic droit sur `install.ps1` → **Exécuter avec PowerShell**, ou
   - `powershell -ExecutionPolicy Bypass -File install.ps1`
   - Racine des projets optionnelle : `-ProjectsRoot "C:\vos\projets"`. Plusieurs sont acceptées :
     `-ProjectsRoot "C:\vos\projets","D:\autres\projets"`.
3. Ouvrez **« Claude Sessions »** depuis le Bureau ou le menu Démarrer. Pour l'épingler : clic droit
   sur le raccourci → **Épingler à la barre des tâches**.

L'installateur est idempotent, sauvegarde votre `settings.json` avant de le modifier et ne duplique
ni raccourcis ni hooks.

## Configuration (`%LOCALAPPDATA%\claude-sessions\config.json`)

```json
{
  "roots": ["C:\\PSProjects", "G:\\Mon Drive\\Projets"],
  "exclude": ["\\_backup\\", "\\instantane\\"]
}
```

- **`roots`** : tous les dossiers à scanner, jusqu'à 4 niveaux de profondeur. L'ancien format à une
  seule racine (`"root": "C:\\PSProjects"`) est toujours lu, donc les installations existantes
  continuent de fonctionner.
- **`exclude`** : optionnel. Écarte du registre tout `LAST_SESSION.md` dont le chemin contient l'un
  de ces fragments. Utile pour les copies figées (un instantané de migration, une sauvegarde) :
  elles contiennent des projets entiers avec leur propre `LAST_SESSION.md`, qui apparaîtraient
  sinon en double, pointant vers un dossier mort au lieu du projet vivant.

Ce fichier s'écrit **sans BOM**. `Set-Content -Encoding UTF8` en ajoute un sous PowerShell 5.1.

## Mettre à jour

Pour une nouvelle version : **double-cliquez sur `update.bat`** (il fait `git pull` et redéploie). Pas de git ? Retéléchargez le dépôt (Code → Download ZIP) et lancez `install.bat`. La version installée s'affiche en bas du tableau de bord.

## Désinstaller

Lancez `uninstall.bat` (double-clic) ou `powershell -ExecutionPolicy Bypass -File uninstall.ps1`. Cela
supprime les raccourcis, le hook `SessionEnd` (avec sauvegarde de `settings.json`) et le dossier
runtime `%LOCALAPPDATA%\claude-sessions`. Le dépôt source et les `LAST_SESSION.md` de vos projets ne sont pas touchés.

## Comment générer une session (`LAST_SESSION.md`)

Dans Claude Code, lancez `/save-session` (enregistre `LAST_SESSION.md` ; le registre se rafraîchit à la fin de la session).
Vous pouvez aussi créer un `LAST_SESSION.md` à la racine d'un projet à la main. Puis
cliquez sur **Actualiser** dans le tableau de bord.

## Utiliser comme plugin Claude Code (optionnel)

Ce dépôt est aussi un plugin (marketplace propre). Pour l'activer, ajoutez le marketplace et activez
le plugin `claude-sessions` ; son hook `SessionStart` déploie l'app et le hook `SessionEnd` rafraîchit
le registre. Voir `.claude-plugin/marketplace.json`.
