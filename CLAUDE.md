# CLAUDE.md

Este arquivo fornece orientações ao Claude Code (claude.ai/code) ao trabalhar com o código neste repositório.

## Visão Geral do Projeto

Este é um projeto inicial utilizando o **BMad Method** (v6.0.4) — um framework de desenvolvimento ágil orientado por IA. O pacote `bmad-method` está instalado como dependência de desenvolvimento, mas o framework ainda não foi inicializado no projeto. Nenhum código-fonte de aplicação existe ainda.

## Configuração do Framework BMad

Para inicializar o framework BMad Method neste projeto:

```bash
npx bmad-method install
```

Ou usando o script npm:

```bash
npm run bmad:install
```

Isso irá solicitar a configuração (módulos, ferramentas de IA) e gerar os arquivos de agentes e workflows. Para instalação não-interativa:

```bash
npx bmad-method install --directory . --modules bmm --tools claude-code --yes
```

## Após a Instalação

Com o framework BMad instalado, use `/bmad-help` dentro do Claude Code para obter orientação sobre quais workflows e agentes utilizar. O framework oferece:

- **12+ agentes especializados** (PM, Arquiteto, Desenvolvedor, UX, Scrum Master, etc.)
- **34+ workflows estruturados** cobrindo todo o ciclo de vida do desenvolvimento
- **Party Mode** — múltiplos personas de agentes colaborando em uma única sessão

## Requisito do Node.js

É necessário Node.js v20.0.0 ou superior.
