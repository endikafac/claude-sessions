# Claude Sessions

[English](README.md) · [Español](README.es.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Galego](README.gl.md) · [Català](README.ca.md) · [Italiano](README.it.md) · **Português** · [Português (Brasil)](README.pt-BR.md)

Um painel local para o [Claude Code](https://claude.com/claude-code): veja o que está aberto e **retome exatamente onde ficou** depois de fechar uma janela, de uma falha ou de um reinício. Windows, macOS e Linux. Uma pequena aplicação Node.js: **sem dependências, sem contas, nada sai do seu computador**.

![Claude Sessions](docs/img/dashboard-en.png)

## Porquê usá-lo

- **Um cartão por pasta de projeto.** Sessões abertas, cronologia das conversas e nota de passagem no mesmo sítio, da mais recente para a mais antiga.
- **Retoma exata.** "Retomar" executa `claude --resume <id>` na pasta certa, por isso volta à mesma conversa e não apenas à "última". As que terminaram de forma anormal aparecem como **Interrompida**, com um botão para as retomar todas após um reinício.
- **Ir para uma sessão aberta** com um clique (Windows: a janela; macOS: o separador exato do Terminal ou iTerm; Linux/X11: a janela).
- **Privado por conceção.** Lê apenas ficheiros que o Claude Code já guarda em `~/.claude`, escuta só em `127.0.0.1`, não envia nada para lado nenhum e não tem dependências para auditar.
- **Nada a configurar.** Funciona à primeira e fecha-se sozinho pouco depois de fechar a sua janela.
- Nove idiomas, tema claro e escuro, utilizável com teclado e leitor de ecrã, adaptável.

## Instalação

Requer [Node.js 18+](https://nodejs.org) (`winget install OpenJS.NodeJS.LTS`, `brew install node` ou o gestor de pacotes do seu Linux). Com Chrome, Edge, Brave ou Chromium abre como janela de aplicação; com outro navegador, num separador normal.

Experimente sem instalar nada:

```
npx github:endikafac/claude-sessions
```

Ou instale um atalho (menu Iniciar e Ambiente de trabalho, `~/Applications` ou menu de aplicações):

```
git clone https://github.com/endikafac/claude-sessions
cd claude-sessions
```

- **Windows:** duplo clique em `install.bat`
- **macOS / Linux:** `./install.sh`

Execute de novo quando quiser para atualizar. Nunca toca em `~/.claude/settings.json`. Opcional: indique pastas com notas `LAST_SESSION.md` com `--roots "/caminho/a,/caminho/b"`.

## Utilização

1. Abra o **Claude Sessions**. Os projetos com uma sessão aberta aparecem primeiro.
2. **Ir para esta sessão** traz o seu terminal para a frente. **Retomar** reabre uma conversa passada. **Abrir o Claude Code** inicia uma na pasta, conforme escolher no topo: continuar, escolher, nova ou nova com nota.
3. Pesquise com `/`. Filtros: todos, abertos, interrompidos, hoje, esta semana.
4. Falta alguma coisa? Execute `node app/launch.mjs --doctor` (mostra contagens e caminhos, nunca texto de conversas).

## Como funciona

`app/launch.mjs` arranca um servidor mínimo em `127.0.0.1` (porta aleatória) e abre-o como janela de aplicação; cerca de 45 segundos depois de fechar a janela, termina. Os dados vêm de `~/.claude/sessions/*.json` (sessões abertas), `~/.claude/projects/*/<id>.jsonl` (conversas) e `~/.claude/handoffs/*.md` (notas). Respeita `CLAUDE_CONFIG_DIR`.

## Privacidade e segurança

Apenas loopback, um token por arranque em cada chamada, verificação do cabeçalho Host, CSP estrita, limite de tamanho dos pedidos, e só abre pastas, ficheiros e sessões que a sua própria análise encontrou. Ver [SECURITY.md](SECURITY.md).

## Limites honestos e o que se faz a respeito

- **O Claude Code apaga as conversas antigas** passados cerca de 30 dias por predefinição (`cleanupPeriodDays` em `~/.claude/settings.json`). Aumente o valor para ter mais histórico; esta aplicação só mostra o que ainda existe.
- **Requer Node.js 18+.** Comandos de instalação de uma linha acima, ou execute com `npx` sem instalar nada.
- **Depende de ficheiros que o Claude Code escreve em `~/.claude`**, que não são uma API pública e podem mudar. A leitura é defensiva (as entradas danificadas são ignoradas), coberta por testes, e `--doctor` mostra o que encontra.
- **Trazer uma janela para a frente** não é possível no Wayland, e o macOS pede permissão de Automação na primeira vez. A aplicação diz-lho em vez de falhar em silêncio.
- **Só aparecem as conversas deste computador.** Cada computador tem a sua lista.
- Sem ligação à Anthropic. "Claude" e "Claude Code" são marcas do respetivo proprietário.

## Opcional: nota de passagem central

Tira as notas de sessão das suas pastas de projeto: um hook `SessionStart` carrega `~/.claude/handoffs/<pasta>.md` e `/contexto` escreve-o. Um comando, seguro de repetir, com cópias de segurança:

```
node claude-setup/install-claude-setup.mjs
```

## Contribuir e licença

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Testes: `cd app && node --test` (o CI usa Windows, macOS e Linux, Node 18 e 22). Desinstalar: `node app/install.mjs --uninstall` (`--purge` apaga também as definições). Licença: [MIT](LICENSE).
