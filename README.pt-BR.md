# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · [Português](README.pt.md) · **Português (Brasil)**

Um painel local para o [Claude Code](https://claude.com/claude-code): veja o que está aberto e **retome exatamente de onde parou** depois de fechar uma janela, de uma queda ou de uma reinicialização. Windows, macOS e Linux. Um pequeno aplicativo Node.js: **sem dependências, sem contas, nada sai do seu computador**.

![Claude Sessions](docs/img/dashboard-en.png)

## Por que usar

- **Um cartão por pasta de projeto.** Sessões abertas, linha do tempo das conversas e nota de passagem no mesmo lugar, da mais recente para a mais antiga.
- **Retomada exata.** "Retomar" executa `claude --resume <id>` na pasta certa, então você volta para a mesma conversa e não só para a "última". As que terminaram de forma anormal aparecem como **Interrompida**, com um botão para retomar todas depois de reiniciar.
- **Ir para uma sessão aberta** com um clique (Windows: a janela; macOS: a aba exata do Terminal ou iTerm; Linux/X11: a janela).
- **Privado por design.** Lê apenas arquivos que o Claude Code já guarda em `~/.claude`, escuta só em `127.0.0.1`, não envia nada para lugar nenhum e não tem dependências para auditar.
- **Nada para configurar.** Funciona de primeira e se fecha sozinho pouco depois de você fechar a janela.
- Nove idiomas, tema claro e escuro, utilizável com teclado e leitor de tela, responsivo.

## Instalação

Requer [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` ou o gerenciador de pacotes do seu Linux). Com Chrome, Edge, Brave ou Chromium abre como janela de aplicativo; com outro navegador, em uma aba normal.

Experimente sem instalar nada:

```
npx github:endikafac/claude-sessions
```

Ou instale um atalho (menu Iniciar e Área de trabalho, `~/Applications` ou menu de aplicativos):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** clique duas vezes em `install.bat`
- **macOS / Linux:** `./install.sh`

Execute de novo quando quiser para atualizar. Nunca mexe em `~/.claude/settings.json`. Opcional: informe pastas com notas `LAST_SESSION.md` com `--roots "/caminho/a,/caminho/b"`.

## Uso

1. Abra o **Claude Sessions**. Os projetos com uma sessão aberta aparecem primeiro.
2. **Ir para esta sessão** traz o terminal dela para a frente. **Retomar** reabre uma conversa passada. **Abrir o Claude Code** inicia uma na pasta, conforme você escolher no topo: continuar, escolher, nova ou nova com nota.
3. Busque com `/`. Filtros: todos, abertos, interrompidos, hoje, esta semana.
4. Está faltando algo? Execute `node app/launch.mjs --doctor` (mostra contagens e caminhos, nunca o texto das conversas).

## Como funciona

`app/launch.mjs` inicia um servidor mínimo em `127.0.0.1` (porta aleatória) e o abre como janela de aplicativo; cerca de 45 segundos depois de fechar a janela, ele encerra. Os dados vêm de `~/.claude/sessions/*.json` (sessões abertas), `~/.claude/projects/*/<id>.jsonl` (conversas) e `~/.claude/handoffs/*.md` (notas). Respeita `CLAUDE_CONFIG_DIR`.

## Privacidade e segurança

Somente loopback, um token por inicialização em cada chamada, verificação do cabeçalho Host, CSP estrita, limite de tamanho das requisições, e só abre pastas, arquivos e sessões que a própria varredura encontrou. Veja [SECURITY.md](SECURITY.md).

## Limites honestos e o que é feito a respeito

- **O Claude Code apaga as conversas antigas** depois de cerca de 30 dias por padrão (`cleanupPeriodDays` em `~/.claude/settings.json`). Aumente o valor para ter mais histórico; este aplicativo só mostra o que ainda existe.
- **Requer Node.js 18+.** Comandos de instalação de uma linha acima, ou execute com `npx` sem instalar nada.
- **Depende de arquivos que o Claude Code grava em `~/.claude`**, que não são uma API pública e podem mudar. A leitura é defensiva (entradas quebradas são ignoradas), coberta por testes, e `--doctor` mostra o que encontra.
- **Trazer uma janela para a frente** não é possível no Wayland, e o macOS pede permissão de Automação na primeira vez. O aplicativo avisa em vez de falhar em silêncio.
- **Só aparecem as conversas deste computador.** Cada computador tem a sua lista.
- Sem vínculo com a Anthropic. "Claude" e "Claude Code" são marcas do respectivo proprietário.

## Opcional: nota de passagem central

Tira as notas de sessão das suas pastas de projeto: um hook `SessionStart` carrega `~/.claude/handoffs/<pasta>.md` e `/contexto` escreve nele. Um comando, seguro para repetir, com backups:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuir e licença

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Testes: `cd app && node --test` (o CI usa Windows, macOS e Linux, Node 18 e 22). Desinstalar: `node app/install.mjs --uninstall` (`--purge` apaga também as configurações). Licença: [MIT](LICENSE).
