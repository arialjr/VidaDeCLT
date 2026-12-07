# Registro de desenvolvimento

## 07/12/2026 · Fase 0 · Versão 0.1.0

A pasta estava vazia. O projeto foi iniciado em Git local, com o [GDD](GDD.md) preservado integralmente. O hash SHA-256 foi conferido contra o original. Nenhuma publicação externa foi feita.

### O que já é jogável

- Criação com nome, quatro avatares e perfil Esforçado. O jogador começa sem emprego. A Gambiarra Technologies oferece estágio em tecnologia e a primeira promoção para Auxiliar.
- Calendário de 30 dias por mês, semana de sete dias, intervalo de almoço, doze atividades, saída do expediente e sono. O relógio para em decisões pendentes.
- Dez histórias com escolhas, pesos, intervalos mínimos e gatilhos. Há testes de competência, relações com Beto e Vera e efeitos adiados. Na sexta, o pedido de última hora pode aparecer ao fechar o expediente, mesmo após outro evento.
- Um desafio de reunião com quatro cartas, intenção da chefia, credibilidade, paciência, simulação e retomada do combate. O desafio volta após sete dias.
- Cinco metas semanais em rotação, três habilidades e dois equipamentos. As metas recompensam rotinas variadas enquanto o jogador busca o primeiro aumento.
- Salário proporcional, despesas, dívida, pagamento por freela, advertência, demissão e recontratação. A promoção considera o período no cargo, desempenho, vaga e nota ponderada.
- Salvamento local por decisão, cópia anterior, migração, importação, exportação, exclusão com confirmação e detecção de uma segunda aba escrevendo na mesma partida.

### Decisões de escopo

A entrada na empresa é direta para permitir experimentar a rotina e o primeiro evento rapidamente. A primeira atividade elegível com história disponível produz uma decisão. Depois, há uma chance de 48% por ação elegível, com um evento comum por dia e um horário reservado para o de sexta. Não há cobrança de tempo real. A dívida é quitada automaticamente pelas próximas receitas. A sala de reunião usa React para manter as cartas acessíveis pelo teclado. A área profissional está vinculada à vaga de tecnologia.

### Evidência de verificação

| Verificação | Resultado |
| --- | --- |
| TypeScript estrito, ESLint e build Vite | Aprovados. O Rollup descartou dois comentários de otimização do Zod sem interromper o build. |
| [Vitest](../src/tests/game.test.ts) | 14 testes aprovados. A simulação de 90 dias confirmou promoção no dia 60 e pagamentos de R$ 1.200, R$ 1.200 e R$ 1.800. |
| [Playwright](../e2e/career.spec.ts) | 7 testes aprovados no Edge em modo headless. O cenário mensal verificou um pagamento e uma despesa após recarregar. |
| Navegador e armazenamento | Criação, contratação, evento pendente, sono, reunião com retomada, compra por toque, JSON inválido, restauração e exclusão. Sem erros de console nos cenários finais. |
| Interface | Larguras de 360, 768 e 1440 px, navegação por teclado, toque emulado e inspeção visual da abertura, painel e combate. |

O Chrome instalado apresentou erro de inicialização pelo Playwright. O download do Chromium separado falhou na rede. A suíte usou o Edge instalado, com contextos isolados. Ainda faltam testes em aparelhos físicos, Firefox e Safari.

A validação inicial encontrou uma escolha sem saída garantida no evento da impressora. Enviar o PDF agora custa saúde mental, sem exigir energia. Todos os eventos possuem uma resposta possível com saldo, energia e tempo disponível zerados.

### Próximo ciclo

1. Fazer playtests com pessoas, observar o tempo até a primeira decisão, a frequência de repetição, o uso das cartas e se existe uma estratégia dominante. Não há telemetria.
2. Ajustar ritmo e variedade antes de ampliar a carreira. Dez histórias se repetem ao longo de vários meses e o balanceamento ainda é experimental.
3. Expandir entrevistas, perfis, cargos, empresas, histórias e relações. A campanha atual termina sua progressão de cargos em Auxiliar. A trajetória até CEO, as árvores completas, os investimentos e o modo empresarial pertencem a etapas futuras.
