# CLT Simulator — Do Estagiário ao CEO

Vertical slice 0.1.0 • RPG corporativo em português brasileiro, para um jogador, com campanha local.

## Jogar

Use Node.js 24 e pnpm 11.25.0, versões usadas no desenvolvimento. Na raiz do projeto, execute

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 5173 --strictPort
```

Abra [o jogo local](http://127.0.0.1:5173/). Volte sempre pelo mesmo endereço e navegador para acessar a partida. A versão de produção é estática e precisa ser servida por HTTP. Dispensa conta, variáveis de ambiente, banco remoto e chaves.

1. Em **Novo jogo**, escolha o nome e o avatar. Busque a vaga na Gambiarra Technologies. A integração consome uma hora.
2. Trabalhe, escolha uma resposta ao primeiro imprevisto e enfrente a supervisora. A fala dela indica qual carta reduz o dano. Concordar devolve paciência. É possível simular a reunião.
3. Acompanhe as metas da semana e os custos das atividades. Bater o ponto avança até as 17h. Dormir encerra o dia. Em dias úteis após a contratação, pular todas as entregas custa desempenho.
4. No fim de cada mês de 30 dias, confira **Finanças**. O estágio paga R$ 1.200 por mês completo e as contas somam R$ 800. Um saldo insuficiente vira dívida. Freelas e outros recebimentos a amortizam.
5. Para virar Auxiliar, complete 60 dias no cargo com desempenho e nota de avaliação de pelo menos 70, em empresa com vaga. O aumento para R$ 1.800 vale a partir do mês seguinte. A campanha segue após o primeiro aumento.

O perfil Esforçado recebe 15% a mais de XP. Cada nível dá um ponto para gastar em Habilidades. A loja equipa compras automaticamente. Ações, importação e janelas aceitam teclado. Esc fecha janelas opcionais. Decisões e reuniões precisam ser resolvidas para avançar. Som e animações podem ser desligados.

## Verificar

| Comando | Verificação |
| --- | --- |
| `pnpm typecheck` | TypeScript estrito |
| `pnpm lint` | ESLint e regras de hooks |
| `pnpm test` | Vitest, motor e IndexedDB simulado |
| `pnpm e2e` | Playwright, servidor local automático ou já aberto na porta 5173 |
| `pnpm build` | Tipos e bundle estático em `dist` |
| `pnpm preview` | Servir o último build localmente |

No Windows o Playwright usa Edge se estiver instalado no caminho padrão. Nos demais ambientes, execute `pnpm exec playwright install chromium` antes do primeiro teste. A variável opcional `PW_CHANNEL` permite escolher outro canal local. O carregador `runner` evita que o empacotamento da configuração tente percorrer pastas restritas do OneDrive.

## Estrutura

| Módulo | Responsabilidade |
| --- | --- |
| [Motor](src/game/engine/index.ts) | Cria snapshots e aplica comandos puros, bloqueando comandos obsoletos ou incompatíveis com decisões pendentes |
| [Sistemas](src/game/systems/) | Tempo, carreira, rotina, economia, eventos, metas, progressão, relações e reunião |
| [Conteúdo](src/game/content/) e [schemas](src/game/models/content.ts) | JSON validado por Zod, referências estáveis e verificação de saída gratuita em cada evento |
| [Balanceamento](src/game/balance/index.ts) e [sorteios](src/game/rng/index.ts) | Parâmetros, limites, XP e gerador determinístico Mulberry32 |
| [Persistência](src/persistence/index.ts) e [store](src/store/index.ts) | IndexedDB transacional e ponte Zustand entre motor e telas |
| [Telas](src/screens/) e [interface](src/ui/) | React, Tailwind, CSS, componentes acessíveis e áudio sintetizado |

A batalha usa componentes React e comandos do motor. Cartas por turno dispensam uma segunda camada de renderização. O saldo é inteiro em centavos. O acumulador salarial soma a taxa mensal de cada dia ativo e divide por 30 apenas no fechamento, evitando arredondamento diário.

### Expandir pelo catálogo

- Em [catalog.json](src/game/content/catalog.json), adicione perfis com atributos e bônus de XP. A seleção aparece quando houver mais de um. Para empresas, associe o cargo de entrada e os IDs de chefia e colega a NPCs da mesma organização. O próximo cargo é definido por `next`.
- Adicione equipamentos e habilidades com `action`, variações de `stats` e/ou `minutes`. Equipamentos usam `price` em centavos e habilidades aceitam `requires`. O painel e os modificadores são calculados a partir desses registros.
- Em [events.json](src/game/content/events.json), use um ID novo, um gatilho dentre `office`, `free` e `closing`, peso e intervalo mínimo em dias. O campo opcional `company` restringe a história à empresa. Use `sexta` como exemplo de efeito agendado e `impressora` para testes de habilidade. Garanta uma escolha sem condições, custo de tempo, saldo ou energia.
- Em [actions.json](src/game/content/actions.json) ficam os custos e efeitos da rotina. Em [goals.json](src/game/content/goals.json), cada meta referencia ações e quantidades. As metas se alternam às segundas.
- A inclusão de conteúdo que usa as regras existentes dispensa alterações no motor. Mecânicas inéditas exigem tipos, validação e testes próprios. Preserve IDs publicados ou prepare migrações antes de removê-los.

### Saves

Uma partida por origem do navegador. Cada decisão grava o novo estado e a versão anterior em uma transação. A revisão evita duas escritas simultâneas e o identificador da última gravação detecta abas desatualizadas. Uma falha de leitura do snapshot principal tenta recuperar o backup. Sem acesso ao IndexedDB, o aviso de modo em memória indica que é necessário exportar antes de sair.

Em Configurações, exporte o JSON antes de limpar os dados do site. Importações têm limite de 1 MB, validação e confirmação. A versão 2 inclui as metas e lê snapshots de desenvolvimento das versões 0 e 1. O histórico recente conserva 50 mensagens, 60 decisões e 100 lançamentos. A exclusão confirmada limpa a partida e o backup.

## Referências

- [GDD original](docs/GDD.md) e [progresso](docs/PROGRESSO.md)
- [Arte de abertura](public/escritorio.png) e [prompt original](docs/ARTE.txt). Logo, avatares, ícones do menu e sons foram implementados no projeto. Fontes Jersey 10 e Nunito Sans via Fontsource, sob OFL. Ícones adicionais do Lucide.
- Documentação de [Vite](https://vite.dev/guide/), [Tailwind para Vite](https://tailwindcss.com/docs/installation/using-vite), [Vitest](https://vitest.dev/guide/) e [Playwright](https://playwright.dev/docs/browsers).
