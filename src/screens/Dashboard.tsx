import { useState } from 'react'
import {
  Settings,
  BriefcaseBusiness,
  Clock3,
  Coins,
  MoonStar,
  MessagesSquare,
  Coffee,
  NotebookPen,
  Gamepad2,
  Zap,
  Presentation,
  Dumbbell,
  Armchair,
  Monitor,
  ChartNoAxesCombined,
  Search,
  HandCoins,
  BadgeCheck,
  ShoppingBag,
  UserRound,
  Wallet,
  History,
  type LucideIcon,
} from 'lucide-react'
import { rules, xpNeeded } from '../game/balance'
import { actions, catalog, labels, lookup, type Stat } from '../game/models/content'
import { role, score } from '../game/systems/career'
import { date, dayName, month, time, weekday } from '../game/systems/clock'
import { money } from '../game/systems/economy'
import { preview } from '../game/systems/routine'
import type { Game } from '../game/models/state'
import { send, useSession } from '../store'
import { Avatar, duration, effects, Meter, Modal } from '../ui/common'
import { Decisions } from './Decisions'
import { LogOut } from 'lucide-react'
import { done, weekly } from '../game/systems/goals'
const icons: Record<string, LucideIcon> = {
  work: BriefcaseBusiness,
  fix: Zap,
  coffee: Coffee,
  talk: MessagesSquare,
  fake: Monitor,
  meeting: Presentation,
  overtime: Coins,
  study: NotebookPen,
  gym: Dumbbell,
  game: Gamepad2,
  gig: HandCoins,
  rest: Armchair,
}
const meters = [
  ['energy', 'yellow'],
  ['mental', 'green'],
  ['performance', 'blue'],
  ['bossRep', 'purple'],
  ['hrSuspicion', 'pink'],
] as const
const tabs = [
  ['Perfil', UserRound],
  ['Finanças', Wallet],
  ['Habilidades', ChartNoAxesCombined],
  ['Loja', ShoppingBag],
  ['Histórico', History],
] as const
type Panel = (typeof tabs)[number][0] | 'Vagas' | null

function Log({ g, all = false }: { g: Game; all?: boolean }) {
  return (
    <div aria-live="polite" className="log">
      {g.log.slice(0, all ? 50 : 4).map((l, i) => (
        <div key={g.log.length + '-' + i}>
          <small>
            Dia {l.day} · {time(l.minute)}
          </small>
          {l.message}
        </div>
      ))}
    </div>
  )
}
function Details({ g, panel, close }: { g: Game; panel: Panel; close: () => void }) {
  if (!panel) return null
  return (
    <Modal title={panel} close={close}>
      <div className="stack">
        {panel === 'Histórico' && <Log g={g} all />}
        {panel === 'Perfil' && (
          <>
            <h3>
              {g.name} · {lookup(catalog.profiles, g.profile).name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(labels).map((k) => (
                <Meter key={k} label={labels[k as Stat]} value={g.stats[k as Stat]} />
              ))}
            </div>
            <h3>Colegas</h3>
            {catalog.npcs.map((n) => (
              <div key={n.id} className="well">
                {n.name} · {n.role} · {n.trait}
                <p>Relação {g.friends[n.id] ?? 0} / 100</p>
              </div>
            ))}
          </>
        )}
        {panel === 'Vagas' &&
          catalog.companies
            .filter((c) => c.vacancies)
            .map((c) => {
              const job = lookup(catalog.roles, c.entry)
              return (
                <div className="stack" key={c.id}>
                  <h3>{c.name}</h3>
                  <p>{c.culture}</p>
                  <div className="well">
                    {job.name} · {c.sector}
                    <p>{money(job.salary)} por mês · Seg a sex · 8h às 17h</p>
                  </div>
                  <p>
                    O RH aprovou seu currículo. A integração leva uma hora e o pagamento é proporcional
                    aos dias de contrato.
                  </p>
                  <button
                    className="primary"
                    disabled={g.minute > 1260}
                    onClick={() => {
                      send({ type: 'hire', id: c.id }, g)
                      close()
                    }}
                  >
                    Aceitar vaga
                  </button>
                </div>
              )
            })}
        {panel === 'Finanças' && (
          <>
            <h3>Patrimônio · {money(g.cash - g.debt)}</h3>
            <p>
              Saldo {money(g.cash)} · Dívida {money(g.debt)}
            </p>
            <div className="well">
              Salário mensal · {money(role(g)?.salary ?? 0)}
              <p>Acumulado até ontem · {money(Math.round(g.earned / rules.month))}</p>
              <p>Despesas mensais · {money(rules.expenses)}</p>
            </div>
            <p>
              O fechamento ocorre ao dormir no dia 30 de cada mês. Se faltar dinheiro, a próxima receita
              abate a dívida. Freelas ajudam a completar a renda.
            </p>
            <h3>Extrato</h3>
            {!g.transactions.length && <p>Nenhum lançamento ainda.</p>}
            {g.transactions.map((t, i) => (
              <div className="flex justify-between gap-3" key={i}>
                <span>
                  Dia {t.day} · {t.label}
                </span>
                <b className={t.cents < 0 ? 'danger' : 'gain'}>{money(t.cents)}</b>
              </div>
            ))}
          </>
        )}
        {panel === 'Habilidades' && (
          <>
            <h3>{g.points} ponto(s) disponíveis</h3>
            <p>Ganhe um ponto por nível. Cada habilidade custa um ponto.</p>
            {catalog.skills.map((k) => {
              const known = g.skills.includes(k.id),
                required = k.requires && !g.skills.includes(k.requires)
              return (
                <button
                  key={k.id}
                  className="choice"
                  disabled={known || !g.points || !!required}
                  onClick={() => send({ type: 'skill', id: k.id }, g)}
                >
                  {k.name} {known ? '✓' : ''}
                  <small>
                    {k.description}{' '}
                    {required ? 'Requer ' + lookup(catalog.skills, k.requires!).name : ''}
                  </small>
                </button>
              )
            })}
          </>
        )}
        {panel === 'Loja' && (
          <>
            <h3>Saldo · {money(g.cash)}</h3>
            <p>Equipamento comprado é ativado na hora.</p>
            {catalog.equipment.map((k) => (
              <button
                key={k.id}
                className="choice"
                disabled={g.equipment.includes(k.id) || g.cash < k.price}
                onClick={() => send({ type: 'buy', id: k.id }, g)}
              >
                {k.name} · {g.equipment.includes(k.id) ? 'Equipado' : money(k.price)}
                <small>{k.description}</small>
              </button>
            ))}
          </>
        )}
      </div>
    </Modal>
  )
}
export function Dashboard({ game: g, settings }: { game: Game; settings: () => void }) {
  const [panel, open] = useState<Panel>(null)
  const offline = useSession((s) => s.offline)
  const office = !!g.job && weekday(g.day) <= 5,
    shift = office && g.minute < rules.shiftEnd
  const job = role(g),
    company = g.job && lookup(catalog.companies, g.job.company)
  const missing = office && !g.worked && g.job?.since !== g.day
  const visible = actions.filter((a) =>
    shift
      ? a.period === 'office' || a.id === 'rest'
      : a.period === 'free' || (a.period === 'extra' && office && g.minute < 1140),
  )
  const next = job?.next && lookup(catalog.roles, job.next)
  return (
    <main className="game">
      <header>
        <h2>
          <span>CLT</span> Simulator
        </h2>
        <div className="flex gap-3 items-center">
          <span className="save">
            <BadgeCheck size={17} />
            {offline ? 'Só em memória' : 'Save automático'}
          </span>
          <button className="icon" aria-label="Configurações" onClick={settings}>
            <Settings />
          </button>
        </div>
      </header>
      <div className="shell">
        <div className="panel profile">
          <div className="flex gap-3 items-center">
            <Avatar index={g.avatar} />
            <div className="min-w-0">
              <h3>{g.name}</h3>
              <p>
                {job?.name ?? 'Sem emprego'} · Nv. {g.level}
              </p>
            </div>
          </div>
          <Meter label="XP" value={g.xp} max={xpNeeded(g.level)} tint="purple" />
          <div className="stats">
            {meters.map(([k, tint]) => (
              <Meter key={k} label={labels[k]} value={g.stats[k]} tint={tint} />
            ))}
          </div>
          <button className="wallet" onClick={() => open('Finanças')}>
            <Wallet size={19} />
            {money(g.cash)}
            <small>{g.debt ? 'Em dívida' : job ? money(job.salary) + '/mês' : 'Saldo'}</small>
          </button>
        </div>
        <nav className="tabs" aria-label="Personagem">
          {tabs.map(([name, Icon]) => (
            <button key={name} onClick={() => open(name)}>
              <Icon size={19} />
              {name}
              {name === 'Habilidades' && g.points > 0 ? ' (' + g.points + ')' : ''}
            </button>
          ))}
        </nav>
        <section className="routine">
          <div className="scene">
            <div className="kicker">
              {dayName(g.day)} · Dia {date(g.day)} · Mês {month(g.day)}
            </div>
            <div className="clock">
              <Clock3 />
              {time(g.minute)}
            </div>
            <strong>
              {shift
                ? company?.name
                : weekday(g.day) > 5
                  ? 'Fim de semana'
                  : g.job
                    ? 'Depois do expediente'
                    : 'Em busca de emprego'}
            </strong>
          </div>
          {!g.job && (
            <button
              className="primary w-full mt-4"
              onClick={() => open('Vagas')}
              disabled={g.minute > 1260}
            >
              <Search />
              Procurar emprego
            </button>
          )}
          {g.log[0] && (
            <div className="recent" aria-live="polite">
              {g.log[0].message}
            </div>
          )}
          <div className="section-title">
            <h2>{shift ? 'Expediente' : 'Tempo livre'}</h2>
            <span>{shift ? '8h – 17h · Almoço às 12h' : 'Até 22h'}</span>
          </div>
          <div className="action-grid">
            {visible.map((a) => {
              const p = preview(g, a),
                Icon = icons[a.id] ?? BriefcaseBusiness
              return (
                <button
                  className="action"
                  key={a.id}
                  disabled={!!p.reason}
                  onClick={() => send({ type: 'action', id: a.id }, g)}
                >
                  <span>
                    <Icon size={19} />
                    {a.name}
                    <em>{duration(p.minutes)}</em>
                  </span>
                  <small>
                    {p.reason ||
                      effects(
                        p.stats,
                        a.cash,
                        Math.round(a.xp * (1 + lookup(catalog.profiles, g.profile).xpBonus)),
                      )}
                  </small>
                </button>
              )
            })}
            {shift && (
              <button className="action" onClick={() => send({ type: 'leave' }, g)}>
                <span>
                  <LogOut size={19} />
                  Bater o ponto<em>17h</em>
                </span>
                <small>
                  {missing ? 'Sem entrega hoje · Desempenho −9' : 'Avançar para o tempo livre'}
                </small>
              </button>
            )}
          </div>
          {missing && (
            <p className="mt-3 text-sm">Dormir sem entregar trabalho hoje custa 9 de desempenho.</p>
          )}
          <button className="sleep" onClick={() => send({ type: 'sleep' }, g)}>
            <MoonStar size={20} />
            Dormir e encerrar o dia
          </button>
        </section>
        <aside className="panel news">
          <h3>Na agenda</h3>
          <div className="well">
            {!job
              ? 'Conquiste seu primeiro emprego'
              : next
                ? 'Promoção para ' + next.name
                : 'Você chegou a ' + job.name + '!'}
            <p>
              {!g.job
                ? 'Procure uma vaga e aceite a proposta do RH.'
                : next
                  ? 'Na avaliação mensal, complete 60 dias no cargo, 70 de desempenho e 70 de nota.'
                  : 'Mantenha o desempenho e experimente novas habilidades.'}
            </p>
            {next && g.job && (
              <strong>
                {g.day - g.job.since + 1}/{rules.promotionDays} dias · Nota{' '}
                {score(g).toFixed(1).replace('.', ',')}/{rules.promotionScore}
              </strong>
            )}
          </div>
          <p>
            Fechamento em {31 - date(g.day)} dia(s) · Contas de {money(rules.expenses)}
          </p>
          <div className="well">
            <span className="kicker">{done(g) ? 'Meta cumprida' : 'Meta da semana'}</span>
            <div>{weekly(g).title}</div>
            {Object.entries(weekly(g).targets).map(([id, n]) => (
              <p key={id}>
                {lookup(actions, id).name} · {g.week[id] ?? 0}/{n}
              </p>
            ))}
            <strong>
              {done(g) ? '✓ ' : ''}+{weekly(g).xp} XP base · Até domingo
            </strong>
          </div>
          <h3>Últimas novidades</h3>
          <Log g={g} />
        </aside>
      </div>
      <Details g={g} panel={panel} close={() => open(null)} />
      <Decisions game={g} />
    </main>
  )
}
