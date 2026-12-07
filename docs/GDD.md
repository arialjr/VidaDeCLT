# CLT Simulator — Do Estagiário ao CEO

> Trabalhe pouco, pareça ocupado, sobreviva ao RH e descubra até onde sua carreira pode chegar.

**Documento de design de jogo (GDD) e especificação técnica inicial**  
Versão 0.1 — proposta de desenvolvimento | Idioma: pt-BR

## 1. Visão do produto

Simulador de vida corporativa brasileira com RPG, estratégia, gerenciamento financeiro, humor satírico, eventos procedurais e elementos de Tycoon. Referências de mecânicas: BitLife, The Sims, Game Dev Tycoon, Stardew Valley, Diablo (builds e raridades) e jogos de cartas. Criar identidade e assets originais, sem copiar propriedade intelectual dessas referências.

O jogador começa desempregado ou estagiário, desenvolve habilidades, enfrenta situações corporativas, constrói relacionamentos e patrimônio, podendo virar CEO, especialista, empresário ou conquistar independência financeira. Trabalhar bem é uma estratégia válida, mas não a única: diplomacia, networking, planejamento e sorte também importam. Não há uma única forma de vencer.

**Plataforma:** navegador desktop e mobile; single-player inicialmente; português brasileiro; pixel art 2D com interface moderna de RPG. Sessões de 5–30 minutos, campanha persistente, sem espera em tempo real, sem login obrigatório e sem monetização na primeira versão.

**Pilares:** humor brasileiro; decisões significativas; progressão visível; consequências persistentes; rejogabilidade; equilíbrio entre vida e trabalho. Evitar que o jogo vire uma planilha ou uma sequência de cliques sem escolhas.

## 2. Loop principal

1. Começar o dia, verificar agenda, energia, mensagens e tarefas.
2. Escolher atividades que consomem tempo e recursos.
3. Resolver eventos, desafios e interações com colegas.
4. Receber XP, dinheiro, reputação, itens ou consequências.
5. Encerrar o dia, recuperar recursos e processar eventos agendados.
6. No fechamento mensal, receber remuneração, pagar despesas e revisar desempenho.
7. Investir em habilidades, candidatar-se a vagas, buscar promoções ou mudar de estratégia.

```mermaid
flowchart TD
 A[Início do dia] --> B[Agenda e tarefas]
 B --> C[Escolher ação]
 C --> D{Evento ou desafio?}
 D -->|Sim| E[Decisão ou minigame]
 D -->|Não| F[Aplicar efeitos]
 E --> F
 F --> G{Tempo disponível?}
 G -->|Sim| C
 G -->|Não| H[Encerrar dia]
 H --> I{Fechamento mensal?}
 I -->|Sim| J[Salário, despesas e avaliação]
 I -->|Não| A
 J --> K[Progressão e planejamento]
 K --> A
```

## 3. Criação de personagem

Nome, avatar personalizável, área profissional e perfil inicial. Permitir posteriormente distribuição manual de pontos com orçamento equivalente. Atributos de 0 a 100; os valores abaixo são propostas de balanceamento, não definitivos.

| Perfil | Competência | Carisma | Networking | Malandragem | Resistência | Particularidade |
|---|---:|---:|---:|---:|---:|---|
| Esforçado | 85 | 40 | 50 | 35 | 60 | Aprende rápido, acumula estresse |
| Puxa-Saco | 35 | 95 | 80 | 65 | 45 | Facilidade com superiores |
| Gênio Preguiçoso | 95 | 35 | 40 | 85 | 35 | Resolve tarefas complexas com menos esforço |
| Desenrolado | 60 | 80 | 90 | 65 | 60 | Opções adicionais em eventos |
| Herdeiro | 40 | 70 | 95 | 50 | 70 | Capital e contatos iniciais |
| CLT Raiz | 75 | 45 | 55 | 40 | 95 | Resistência a crises |

Os perfis originais possuem somas diferentes; compensar com bônus, desvantagens ou rebalanceamento em playtests. Nenhum perfil deve dominar todos os caminhos.

### Indicadores dinâmicos

- Energia, saúde mental, saúde física, desempenho, reputação técnica, reputação com chefe, suspeita do RH, satisfação pessoal: 0–100.
- XP, nível, dinheiro, patrimônio, dívida, renda passiva, tempo e histórico de carreira.
- Relacionamento individual com NPCs: -100 a +100.
- Competência, carisma, networking, malandragem e resistência: atributos permanentes.
- Paciência e credibilidade: recursos específicos de batalhas de reunião.

## 4. Carreira e economia salarial

| Nível | Cargo | Salário mensal base fictício |
|---:|---|---:|
| 0 | Desempregado | R$ 0 |
| 1 | Estagiário | R$ 1.200 |
| 2 | Auxiliar | R$ 1.800 |
| 3 | Assistente | R$ 2.500 |
| 4 | Analista Júnior | R$ 3.500 |
| 5 | Analista Pleno | R$ 5.500 |
| 6 | Analista Sênior | R$ 8.500 |
| 7 | Especialista | R$ 12.000 |
| 8 | Supervisor | R$ 15.000 |
| 9 | Coordenador | R$ 19.000 |
| 10 | Gerente | R$ 25.000 |
| 11 | Diretor | R$ 40.000 |
| 12 | Vice-presidente | R$ 65.000 |
| 13 | CEO | R$ 100.000 |
| 14 | Empresário | Variável |

Promoções dependem de desempenho, experiência, reputação, vagas, situação financeira e relacionamento. Pode haver promoção sem aumento, aumento sem promoção, contraproposta, transferência, demissão e mudança lateral. Especialista e gestão podem ser trilhas paralelas. Salários e contratos são abstrações de jogo, não simulação jurídica ou fiscal exata.

## 5. Tempo e atividades

Relógio virtual por minutos; semana de sete dias; expediente padrão 08h–17h com intervalo. Dias úteis e fins de semana distintos. Calendário acelerável quando não há decisões pendentes. Nunca cobrar tempo real do jogador.

| Ação | Duração | Efeito principal |
|---|---:|---|
| Trabalhar normalmente | 240 min | Desempenho, XP, fadiga |
| Resolver problema crítico | 120 min | Reputação técnica, fadiga |
| Café | 15 min | Recuperação temporária |
| Conversar | 30 min | Networking, fofocas |
| Fingir trabalhar | 120 min | Menos fadiga, risco de suspeita |
| Hora extra | 120 min | Dinheiro ou banco de horas |
| Reunião | 60 min | Influência, desgaste |
| Curso | 120 min | XP e habilidades |
| Academia | 60 min | Saúde e resistência |
| Videogame | 120 min | Saúde mental |
| Dormir | 480 min | Recuperação |

Regras sugeridas: limitar ações pelo tempo e energia; impedir café infinito (retornos decrescentes); não avançar automaticamente além de evento pendente; fim de dia processado uma única vez; desempregado pode estudar, procurar vagas, descansar e fazer freelances.

## 6. Eventos: coração do jogo

Eventos têm gatilhos, pré-requisitos, peso, raridade, cooldown, escolhas, testes de habilidade, efeitos imediatos e consequências agendadas. NPCs lembram decisões. Evitar repetir eventos recentes. Resultado aleatório deve ser persistido, sem reroll gratuito ao recarregar.

### Exemplos iniciais completos

| Evento | Escolha | Resultado ilustrativo |
|---|---|---|
| Sexta, 16h58 | Aceitar hora extra | Energia -25, mental -15, chefe +20, R$ 150 |
| Sexta, 16h58 | Recusar por compromisso | Energia +5, mental +15, chefe -10 |
| Sexta, 16h58 | Automatizar com Python | Energia -5, mental +5, chefe +15; novas tarefas futuras |
| Sexta, 16h58 | Esconder-se no banheiro | Mental +10, chefe -5, suspeita +15 |
| Reunião que poderia ser e-mail | Participar | Energia -15, mental -10, chefe +10 |
| Reunião que poderia ser e-mail | Concordar com chefe | Energia -5, mental -5, chefe +20, suspeita +5 |
| Reunião que poderia ser e-mail | Questionar objetivo | Energia -5, mental +5, chefe -15 |
| Reunião que poderia ser e-mail | Jogar escondido | Energia +5, mental +15, suspeita +25 |
| Colega sumido | Proteger colega | Energia -5, mental +5, chefe -5, suspeita +5, favor futuro |
| Colega sumido | Contar onde está | Mental -5, chefe +15, relação piora |
| Colega sumido | Resolver sozinho | Energia -20, mental -5, chefe +20, R$ 100 |
| Colega sumido | Fingir procurar | Energia +5, mental +10, chefe -5, suspeita +20 |
| Pesquisa de clima | Ser sincero | Mental +5, chefe -20, suspeita +15 |
| Pesquisa de clima | Dar nota máxima | Mental -10, chefe +15 |
| Pesquisa de clima | Sugestões construtivas | Energia -5, chefe +5 |
| Pesquisa de clima | Ignorar | Mental -5, suspeita +10 |
| Freelance inesperado | Aceitar | Energia -25, mental -10, R$ 1.200 |
| Freelance inesperado | Descansar | Energia +20, mental +20 |
| Freelance inesperado | Negociar prazo | Energia -10, R$ 800 |
| Freelance inesperado | Indicar colega | Mental +5, R$ 200 |

Valores ilustrativos; na implementação, escolhas devem respeitar tempo, condições e limites. Nem toda consequência precisa ser revelada previamente, mas riscos importantes devem ser sinalizados.

### Raridades e ideias de eventos

Comum: máquina de café quebrada, ponto esquecido, impressora travada. Incomum: chefe liga nas férias, reestruturação, reunião no almoço. Raro: concorrente dobra salário, acordo trabalhista fictício, bônus inesperado. Épico: aquisição por multinacional, rival vira chefe. Lendário: CEO pede sua opinião. Mítico: reunião termina cedo, todos os departamentos concordam.

### Backlog de conteúdo

Meta V1: 100 eventos únicos (não contar variações de texto como eventos). Distribuição sugerida: 25 rotina, 20 chefia/RH, 15 colegas, 15 carreira, 10 finanças, 10 vida pessoal e 5 raros. Criar cadeias de histórias com callbacks, por exemplo: ajudar estagiário → ele se torna gerente → oferece vaga anos depois.

## 7. NPCs e empresas

NPCs possuem nome fictício, avatar, cargo, personalidade, competência, ambição, lealdade, humor, relação, objetivos, memória e vínculos entre si. Podem mudar de cargo, empresa, pedir demissão, ajudar ou rivalizar. Simular eventos relevantes, não cada segundo de todos os NPCs.

Arquétipos: Puxa-Saco (rouba créditos), Veterano (conhecimento histórico), Fofoqueira (informações), Sumido (desaparece em crises), Gênio (resolve problemas), Ditador (microgerencia), Estagiário (curioso), RH (discurso corporativo), Cafeteiro (social), Mentor (ensina), Rival (ambicioso), Pacificador (media conflitos). Personalidades não devem determinar gênero, aparência ou resultados invariáveis.

Permitir NPCs personalizados futuramente; nomes e características de pessoas reais não devem ser publicados sem consentimento.

| Ambiente | Características |
|---|---|
| Startup | Crescimento rápido, instabilidade, equity fictício |
| Indústria automotiva | Emergências, startup, manutenção, viagens, horas extras |
| Multinacional | Benefícios, burocracia, disputa por vagas |
| Setor público | Concurso fictício, estabilidade e progressão previsível |
| Empresa familiar | Nepotismo satírico e mudanças de liderança |
| PJ/freelancer | Autonomia, contratos, renda variável |

Empresas fictícias: Gambiarra Technologies, PuxaSaco Solutions, Grupo Sinergia, ASAP Motors, Família & Filhos Ltda., Planilha Enterprise. Atributos: caixa, cultura, liderança, benefícios, rotatividade, vagas, risco de demissão, setor e tamanho. V1: cinco empresas; setor público e PJ completos em expansões.

## 8. Habilidades e builds

Quatro árvores principais: Técnica → Especialista → Automação → Gênio técnico; Influência → Networking → Persuasão → Diplomata; Liderança → Delegação → Gestão → Executivo; Malandragem → Discrição → Desenrolo → CLT lendário.

Desbloquear por XP, pré-requisitos e pontos. Permitir builds híbridas. Sugestões de 25 habilidades:

| Habilidade | Efeito |
|---|---|
| Excel Supremo | Reduz tempo administrativo |
| Ctrl+C/Ctrl+V | Melhora tarefas repetitivas |
| Script Milagroso | Chance de automatizar tarefa |
| Inglês Corporativo | Melhora entrevistas multinacionais |
| Diagnóstico Rápido | Melhora desafios técnicos |
| Mestre dos Atalhos | Reduz tempo de tarefas digitais |
| Documentação Impecável | Melhora auditorias |
| Contatos Estratégicos | Mais propostas de emprego |
| Persuasão | Melhora negociações |
| PowerPoint Persuasivo | Melhora apresentações |
| Escuta Ativa | Melhora relacionamentos |
| Diplomacia | Reduz conflitos |
| Mentor | Desenvolve colegas |
| Delegação Avançada | Distribui tarefas |
| Gestão de Crise | Reduz impactos de emergências |
| Planejamento | Melhora previsibilidade |
| Negociação de Recursos | Melhora orçamento |
| Feedback Construtivo | Melhora moral da equipe |
| Cara de Ocupado | Reduz risco de ociosidade |
| Café na Veia | Bônus temporário de resistência |
| Sexto Sentido Corporativo | Antecipação de reestruturações |
| Escudo do Sindicato | Opções adicionais em conflitos fictícios |
| Saída Estratégica | Melhora transições de carreira |
| Limites Saudáveis | Reduz desgaste por excesso de trabalho |
| Reserva Inteligente | Melhora planejamento de despesas no jogo |

## 9. Inventário e raridades

Slots sugeridos: notebook, cadeira, acessório, roupa, ferramenta, veículo. Raridades: comum, incomum, raro, épico, lendário, mítico. Evitar pay-to-win e itens que invalidem todas as escolhas.

| Item | Raridade | Efeito |
|---|---|---|
| Cadeira que range | Comum | +2 conforto |
| Caneca do funcionário do mês | Incomum | +5 recuperação |
| Fone antirreunião | Raro | -15% desgaste por ruído |
| Notebook de alta performance | Épico | +25% produtividade técnica |
| Planilha ancestral | Lendário | +40% produtividade administrativa |
| Crachá supremo | Mítico | Áreas e eventos exclusivos |

Outros itens: celular, mochila, ferramentas, roupas, carro, computador gamer. Recompensas por eventos, compra e conquistas.

## 10. Vida pessoal e patrimônio

Salário, bônus, comissão, vale-refeição, férias, 13º, horas extras, banco de horas e contratos simplificados. Despesas: aluguel, alimentação, transporte, lazer, contas, cartão e financiamentos. Moradia progride da casa dos pais a imóveis próprios; veículos, viagens, casamento, pets e família como escolhas opcionais. Saúde e satisfação não dependem exclusivamente de riqueza.

Investimentos fictícios: renda fixa, ações, FIIs, renda passiva e crises econômicas. Usar mercado simulado, sem cotação real ou promessa de retorno. Patrimônio = caixa + ativos avaliados - dívidas. Pagamento mensal deve ser idempotente. Valores monetários em centavos inteiros. Se não houver saldo, oferecer renegociação, redução de despesas, freelances ou outras rotas de recuperação.

## 11. Mini-games

- Diagnóstico de falhas: quebra-cabeça lógico com sintomas e evidências; sem depender de conhecimento industrial real.
- Caixa de entrada: classificar e-mails por prioridade antes do limite.
- Fuja do chefe: stealth 2D no escritório para chegar à saída.
- Batalha de reunião: cartas de argumentos, dados, negociação e desculpas.
- Produção em colapso: priorizar máquinas e incidentes em tempo limitado.
- Entrevista: escolhas, negociação salarial e leitura da cultura da empresa.

Oferecer alternativa por simulação baseada em atributos e acessibilidade; não punir quem não consegue jogar desafios de reflexo.

### Batalha de reunião — especificação inicial

Jogador e chefe iniciam com 100 credibilidade; jogador com 80 paciência. Cada turno joga uma carta, aplica efeito e recebe resposta do oponente se ainda ativo. Vitória ao zerar credibilidade do chefe, derrota ao zerar a própria. Paciência limita cartas; deve existir ação de recuperação para evitar softlock.

| Carta | Impacto | Custo de paciência |
|---|---:|---:|
| Apresentar evidências | 28 | 20 |
| Inglês corporativo | 16 | 10 |
| Solicitar recursos | 22 | 15 |
| Concordar estrategicamente | 8 | 0 (recupera 20) |

Bosses: Supervisor Ditador (microgerenciamento), Gerente de Produção (tudo é prioridade), RH (feedback inesperado), Diretor Financeiro (corte de orçamento), Cliente Insatisfeito (escalonamento), Auditor (evidências), Dono (mudança de estratégia), CEO Supremo (reestruturação). Expandir com decks, combos, intenções visíveis, objetivos alternativos e estilos de argumentação. Ganhar nem sempre significa humilhar o outro: acordos também podem vencer.

## 12. Gestão e empreendedorismo (futuro)

Ao tornar-se gerente, contratar, distribuir tarefas, aprovar férias, negociar aumentos, controlar orçamento, desenvolver equipe e entregar projetos. Funcionários têm os mesmos tipos de indicadores do protagonista. Decisões afetam moral, produtividade, rotatividade, conflitos e resultados. O jogador pode repetir os erros dos antigos chefes ou liderar de outra forma.

| Estágio empresarial | Patrimônio indicativo fictício |
|---|---:|
| Freelancer | R$ 5 mil |
| Microempresa | R$ 30 mil |
| Pequena empresa | R$ 150 mil |
| Grande empresa | R$ 1 milhão |
| Multinacional | R$ 10 milhões |
| Império corporativo | R$ 100 milhões |

Definir cultura, salários, benefícios, política remota, contratos, clientes, departamentos e expansão. Separar caixa empresarial do patrimônio pessoal. Possibilidade de falência, venda e retorno à carreira.

## 13. Conquistas e finais

Conquistas iniciais: CLT Raiz (5 anos na empresa), Banheiro Remunerado (24h acumuladas), Dependência Corporativa (1000 cafés), Isso Poderia Ser um E-mail (100 reuniões improdutivas), Camaleão Corporativo (5 mudanças de liderança), Amigo da Onça (10 rivais), Engenheiro da Gambiarra (50 soluções improvisadas), Salário Caiu, Salário Sumiu (gastar salário em 24h), Nem Aí (mental >90 por um ano), O Primo Rico (R$ 1 milhão investido), O Sistema é Meu (empresa própria), Nunca Mais Bater Ponto (independência financeira).

Meta de 30 conquistas V1; conquistas relacionadas a sistemas futuros ficam desativadas até a implementação. Outras ideias: Primeiro Contrato, Primeiro Aumento, Café Salvou o Dia, Sextou, Sobrevivi ao RH, Aprovado na Entrevista, Reserva de Emergência, Mestre das Reuniões, Funcionário do Mês, Demissão Inesperada, De Volta ao Mercado, Mentor, Networking de Ouro, Sem Hora Extra, Multitarefa, Mudança de Empresa, Primeiro Item Raro, Férias Merecidas.

Finais: CEO, Milionário (R$ 10 milhões), Aposentado Precoce (renda passiva cobre despesas), Servidor Estável, Especialista Lendário, Empreendedor, Nômade Digital, Equilibrado, Eterno Estagiário (10 anos), Inimigo do RH (20 demissões). Finais podem virar marcos sem encerrar campanha. New Game+ mantém conquistas e desbloqueia perfis, empresas e dificuldades.

## 14. UX e direção artística

Tela principal: data/hora, cargo, empresa, saldo, salário, patrimônio, energia, saúde mental, desempenho, reputação e suspeita do RH; agenda, botão de ação e feed de acontecimentos. Navegação: Trabalho, Colegas, Finanças, Vida pessoal, Habilidades, Empresas, Compras, Conquistas, E-mails, Configurações.

Pixel art original com ambientes que evoluem: quarto simples, escritório, fábrica, sala de gerente, cobertura. Paleta sugerida: azul-escuro, cinza, verde para ganhos, vermelho para riscos, roxo para raridades. Modo escuro, ícones com rótulos, contraste, navegação por teclado, toque, redução de movimento, texto legível, sem depender só de cor. Trilha lo-fi e sons cômicos opcionais; usar assets originais ou licenciados. Evitar imagens externas de referência como assets finais.

Tom: brasileiro, absurdo, observacional, sem atacar grupos protegidos. Exemplos: “Parabéns, você foi promovido a referência técnica. Seu salário permanece igual.”; “Agora existem dois funcionários desaparecidos.”; “A reunião foi adiada para discutir a próxima reunião.”

## 15. Roadmap

| Fase | Entregas |
|---|---|
| 0 — Vertical slice | Um perfil, uma empresa, 5–10 eventos, rotina, dinheiro, save, interface e uma batalha |
| 1 — Primeiro emprego | 6 perfis, 8 cargos empregados iniciais + desempregado, 5 empresas, 100 eventos, 12 personalidades, 25 habilidades, 30 conquistas planejadas, entrevistas, demissões, promoção, batalha, save e responsividade |
| 2 — Sobrevivência corporativa | NPCs avançados, inventário, árvores completas, empresas e eventos encadeados |
| 3 — Vida adulta | Imóveis, veículos, investimentos, despesas avançadas, saúde e vida pessoal |
| 4 — Mundo corporativo | Minigames, chefões, gestão de equipes |
| 5 — Império | Empresas próprias, finais, New Game+, saves online e rankings opcionais |

Expansões: Caos na Fábrica (PLC, robôs, comissionamento), Home Office, Mobilidade Internacional, Justiça do Trabalho fictícia, Larguei Tudo (criadores de conteúdo), Mercado Financeiro.

---

# Parte II — Especificação técnica para iniciar o desenvolvimento

## 16. Stack e decisões de arquitetura

React + TypeScript + Vite; Tailwind CSS para interface; Zustand para estado; IndexedDB para saves (wrapper como Dexie opcional); Phaser para minigames 2D quando necessário; Vitest para testes unitários; Playwright para testes de navegador; Vercel para hospedagem estática. Supabase somente quando houver demanda por conta, save em nuvem ou ranking. Não exigir backend, API paga ou chave secreta na V1. Fixar versões compatíveis no lockfile após verificar documentação oficial durante implementação.

Motor de regras independente de React; transições puras e testáveis; UI apenas despacha comandos e renderiza estado. Conteúdo em JSON validado em runtime (por exemplo Zod); sem `eval` ou código executável vindo do conteúdo. Identificadores estáveis. Aleatoriedade por PRNG com seed e estado persistido. Valores de tuning em configuração central. Separar relógio, economia, NPCs, eventos, batalha e progressão.

```text
clt-simulator/
  README.md
  docs/GDD.md
  package.json
  src/
    app/                 # inicialização, rotas e layout
    ui/                  # componentes acessíveis
    screens/             # dashboard, carreira, finanças etc.
    game/
      engine/            # reducer, comandos e validação
      systems/           # clock, economy, events, career, npc, combat
      models/            # tipos e schemas
      content/           # JSON: eventos, itens, cargos, empresas, skills
      balance/           # parâmetros ajustáveis
      rng/               # PRNG determinístico
    store/               # ponte Zustand/motor
    persistence/         # IndexedDB, migrations, import/export
    minigames/           # Phaser ou componentes isolados
    assets/              # sprites, fontes licenciadas, sons
    tests/
  e2e/
```

## 17. Modelo de dados proposto

```ts
type Stats = {
  competence: number; charisma: number; networking: number;
  cunning: number; resilience: number;
  energy: number; mental: number; health: number;
  performance: number; technicalRep: number; bossRep: number;
  hrSuspicion: number; satisfaction: number;
};
type GameState = {
  schemaVersion: number; saveId: string; rngState: number;
  clock: { day: number; minute: number };
  player: { id: string; name: string; profileId: string; stats: Stats;
    xp: number; level: number; skillPoints: number; skills: string[] };
  career: { companyId: string | null; roleId: string; salaryCents: number;
    hiredDay: number | null; employmentType: 'none' | 'intern' | 'clt' | 'pj' };
  economy: { cashCents: number; debtCents: number; assets: Asset[];
    transactions: Transaction[]; lastPayrollMonth: number };
  npcs: NPC[]; companies: Company[]; inventory: string[];
  achievements: string[]; eventHistory: EventRecord[];
  pendingEvent: PendingEvent | null; scheduledEffects: ScheduledEffect[];
  combat: CombatState | null; flags: Record<string, boolean>;
};
```

Tipos referenciados (`Asset`, `Transaction`, `NPC`, `Company`, `EventRecord`, `PendingEvent`, `ScheduledEffect`, `CombatState`) deverão ser implementados; o trecho é contrato conceitual, não código compilável isolado. Usar centavos inteiros, dias virtuais inteiros e minuto de 0 a 1439. Datas reais apenas para metadados do save.

### Exemplo de conteúdo declarativo

```json
{
  "id": "friday_urgent_task",
  "title": "Sexta-feira, 16h58",
  "description": "Seu chefe apareceu com uma atividade urgente.",
  "rarity": "common",
  "weight": 10,
  "cooldownDays": 14,
  "conditions": [{"type": "employed"}, {"type": "weekday", "value": 5}],
  "choices": [
    {"id": "accept", "label": "Aceitar hora extra", "durationMinutes": 120,
      "effects": [{"type": "statDelta", "stat": "energy", "value": -25},
                  {"type": "statDelta", "stat": "mental", "value": -15},
                  {"type": "statDelta", "stat": "bossRep", "value": 20},
                  {"type": "cashDelta", "cents": 15000}],
      "result": "Seu chefe adorou, mas seu fim de semana começou atrasado."},
    {"id": "automate", "label": "Automatizar com Python", "durationMinutes": 20,
      "conditions": [{"type": "minStat", "stat": "competence", "value": 60}],
      "effects": [{"type": "statDelta", "stat": "bossRep", "value": 15}],
      "result": "Você resolveu rápido. Agora chegaram mais tarefas."}
  ]
}
```

Definir união discriminada para condições e efeitos; validar referências de IDs, pesos positivos, limites e textos. `weekday` usa ISO (segunda=1, domingo=7); primeiro dia virtual é segunda-feira. Eventos podem cruzar fim de expediente, mas o motor precisa processar mudança de dia corretamente.

## 18. Regras iniciais de balanceamento (propostas ajustáveis)

- Começar com R$ 1.500, energia 85, saúde mental 75, reputação 50 e suspeita 10. Desempregado começa sem chefe ativo; reputação só tem efeito após contratação.
- XP para próximo nível: `100 + 50 * (level - 1)`; conceder 1 ponto de habilidade por nível. Processar múltiplos níveis em uma recompensa.
- Testes probabilísticos: chance = clamp(0.05, 0.95, 0.50 + (atributo - dificuldade)/120 + bônus). Chance e custos comunicados quando relevantes.
- Promoção: avaliação mensal, após tempo mínimo de 60 dias no cargo, desempenho >= 70 e vaga disponível; score inicial ponderado: 35% desempenho, 25% competência, 20% reputação com chefe, 10% networking, 10% reputação técnica. Limiar sugerido 70; ajustar por empresa/cargo.
- Risco de demissão: feedback e advertência precedem desligamento por desempenho; crises financeiras podem disparar eventos próprios. Sempre permitir recuperação e recolocação.
- Um mês virtual tem 30 dias na V1; dia de pagamento no fechamento do mês. Contratação no meio do mês: remuneração proporcional aos dias ativos, via registro de períodos de emprego. Não duplicar salário ao carregar save.
- Despesas básicas iniciais sugeridas R$ 800/mês na casa dos pais; aluguel e outras despesas conforme estilo de vida. Ajustar para que exista progresso sem obrigar grind excessivo.
- Eventos: sortear apenas elegíveis, com cooldown e peso; limite sugerido de 1–3 eventos por dia. Reservar eventos narrativos importantes para gatilhos próprios.
- Recursos limitados a intervalos válidos; dinheiro pode ficar negativo somente via regra explícita de crédito/dívida. Não permitir ações duplicadas, compras impossíveis ou gastar tempo negativo.
- Evitar estratégia dominante: descanso melhora produtividade futura; dedicação excessiva causa desgaste; malandragem pode gerar consequências; relações positivas abrem alternativas.

## 19. Persistência, integridade e segurança

Save automático após cada decisão consolidada, com debounce apenas para preferências de interface. Persistir evento pendente, seed, relógio, transações e resultados. Usar transação IndexedDB para snapshots consistentes; manter backup anterior. Exportar/importar JSON versionado com validação, limite de tamanho e confirmação de substituição. Migrações testadas. Oferecer novo jogo e exclusão de save com confirmação. Informar que limpeza de dados do navegador pode apagar saves locais. Não coletar dados pessoais sem necessidade. Ranking futuro exige servidor autoritativo; não confiar em saves locais para classificação competitiva.

## 20. Testes e critérios de aceitação

### Testes unitários

- Limites de atributos; avanço de dia, semana e mês; salário proporcional e idempotente; despesas e patrimônio; XP com múltiplos níveis; compra com saldo insuficiente; condições e cooldown de eventos; mesma seed reproduz sequência; relações NPC; promoções e demissões; combate com vitória, derrota e recuperação de paciência.
- Validar todos os arquivos de conteúdo e IDs cruzados; migração e recuperação de save; impossibilidade de resolver evento duas vezes.

### Testes de navegador

- Novo personagem → procurar emprego → contratar → trabalhar → evento → dormir → recarregar página → estado intacto.
- Jogar até o fechamento mensal e verificar exatamente um salário e despesas.
- Batalha de reunião completa e retorno à tela principal.
- Exportar e importar save; rejeitar arquivo inválido sem destruir progresso.
- Layout em 360px, 768px e 1440px; navegação por teclado; sem erros de console; sem botões decorativos apresentados como funcionais.

### Definição de pronto para vertical slice

Jogável localmente sem backend; loop de pelo menos uma semana virtual; escolhas produzem efeitos; pelo menos uma promoção possível; desafio de reunião funcional; interface responsiva; save persistente; build, typecheck e testes passando; README com comandos. Não declarar funcionalidade implementada se for apenas placeholder.

## 21. Backlog inicial por ordem de implementação

- [ ] Criar repositório e scaffold React/TypeScript/Vite.
- [ ] Configurar scripts dev, build, typecheck, lint e test.
- [ ] Implementar schemas e GameState inicial.
- [ ] Implementar motor de comandos, RNG e relógio.
- [ ] Criar tela inicial e criação de personagem.
- [ ] Criar dashboard e ações diárias.
- [ ] Implementar eventos declarativos, escolhas e histórico.
- [ ] Implementar contratação, salário, despesas e progressão básica.
- [ ] Implementar save, migração inicial e exportação/importação.
- [ ] Implementar batalha de reunião.
- [ ] Testar vertical slice e ajustar diversão/balanceamento.
- [ ] Expandir conteúdo para metas V1, NPCs, habilidades e conquistas.
- [ ] Revisar acessibilidade, mobile, desempenho e documentação.
- [ ] Publicar build estática em ambiente escolhido após autorização.

## 22. Métricas de playtest

Tempo até primeira escolha interessante (<2 min, meta); tempo até primeiro marco de carreira; diversidade de escolhas e builds; repetição de eventos; frequência de estados sem saída; clareza de consequências; vontade de continuar após 10 minutos. Coletar feedback manual primeiro, sem telemetria obrigatória. Ajustar conteúdo antes de ampliar escopo.

## 23. Prompt para um agente de programação

Copie este bloco junto do GDD para iniciar em um agente de código:

> Você é o engenheiro de software e game designer responsável pelo CLT Simulator. Use este GDD como fonte de requisitos. Comece pela vertical slice da seção 15 e pelos critérios de aceitação da seção 20. Se houver repositório existente, inspecione-o antes de modificar; preserve funcionalidades e padrões úteis. Caso contrário, crie um projeto React + TypeScript + Vite, com arquitetura modular, motor de regras puro, conteúdo JSON validado, RNG determinístico e persistência IndexedDB. Use Zustand e Tailwind quando adequados. Não configure Supabase, autenticação, pagamentos ou deploy nesta etapa. Crie uma interface original, responsiva, divertida, em português brasileiro. Implemente um loop completo de criação de personagem, emprego, ações diárias, eventos com escolhas reais, salário/despesas, progressão, uma batalha de reunião e save automático. Comece com conteúdo pequeno e expansível; não tente implementar todas as expansões de uma vez. Inclua testes unitários e de integração, rode build, typecheck e testes, corrija erros e documente comandos e limitações. Não invente resultados de testes. Evite placeholders clicáveis e funcionalidades falsas. Preserve dados ao atualizar saves. Antes de concluir, informe arquivos principais, funcionalidades realmente prontas, decisões de arquitetura, resultados dos testes e próximos itens do backlog. Quando houver dúvida não bloqueante, escolha uma solução simples, documente a premissa e prossiga.

## 24. Limitações e decisões pendentes

Este documento é uma especificação inicial, não um jogo implementado. Os protótipos interativos da conversa foram convertidos em regras e exemplos textuais; nenhuma imagem ou asset final foi incorporado. A lista de 100 eventos é uma meta de produção, não 100 roteiros já escritos. Valores de salários, custos, raridades, probabilidades, perfis e prazos são fictícios e exigem playtests. A vertical slice, a convenção de meses de 30 dias, a fórmula de XP, o modelo de dados e os critérios técnicos são propostas adicionadas para acelerar o início; podem ser alterados. A escolha de hospedagem e a publicação permanecem pendentes.

**CLT Simulator — Você começa odiando o sistema. Será que terminará fazendo parte dele?**
