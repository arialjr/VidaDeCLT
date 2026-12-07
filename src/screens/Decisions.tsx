import { chance } from '../game/balance'
import { catalog, events, labels, lookup } from '../game/models/content'
import type { Game } from '../game/models/state'
import { cards, intent, odds } from '../game/systems/combat'
import { canPick } from '../game/systems/events'
import { send } from '../store'
import { duration, effects, Meter, Modal } from '../ui/common'

export function Decisions({ game: g }: { game: Game }) {
  const b = g.combat
  if (b && g.job) {
    const boss = lookup(catalog.npcs, lookup(catalog.companies, g.job.company).boss).name
    const reply = intent(b.turn, g.day)
    return (
      <Modal title="Batalha de reunião">
        <div className="stack">
          <div className="grid grid-cols-2 gap-4">
            <Meter label="Você" value={b.player} tint="green" />
            <Meter label={boss} value={b.boss} tint="pink" />
          </div>
          <Meter label="Paciência" value={b.patience} max={80} />
          <p aria-live="polite">{b.log}</p>
          <div className="well">
            <strong>
              Turno {b.turn} · {reply.line}
            </strong>
            <p>
              A resposta ideal reduz o ataque de {reply.hit} para 6. Zere a credibilidade de {boss} antes
              que a sua acabe.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {cards.map((c) => (
              <button
                key={c.id}
                className="choice"
                disabled={c.cost > b.patience}
                onClick={() => send({ type: 'card', id: c.id }, g)}
              >
                {c.name}
                <small>
                  Impacto {c.impact} · {c.cost < 0 ? '+20' : '−' + c.cost} paciência
                </small>
              </button>
            ))}
          </div>
          <button onClick={() => send({ type: 'simulate' }, g)}>
            Simular · {Math.round(100 * odds(g))}% de vitória
          </button>
        </div>
      </Modal>
    )
  }
  if (!g.pending) return null
  const event = lookup(events, g.pending.event)
  return (
    <Modal title={event.title}>
      <div className="stack">
        <span className="kicker">
          {event.rarity} · Dia {g.day}
        </span>
        <p className="text-lg">{event.description}</p>
        {event.choices.map((c) => (
          <button
            key={c.id}
            className="choice"
            disabled={!canPick(g, c)}
            onClick={() => send({ type: 'choose', event: event.id, id: c.id }, g)}
          >
            {c.label}
            <small>
              {[
                duration(c.minutes),
                effects(c.stats, c.cash),
                c.bond
                  ? lookup(catalog.npcs, c.bond.id).name +
                    ' ' +
                    (c.bond.value > 0 ? '+' : '') +
                    c.bond.value
                  : '',
                c.test
                  ? Math.round(100 * chance(g.stats[c.test.stat], c.test.difficulty)) + '% de sucesso'
                  : '',
                c.delay ? 'Consequência futura' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </small>
            {c.test && <small>Se falhar · {effects(c.test.stats)}</small>}
            {!canPick(g, c) && (
              <small>
                {c.conditions
                  .map((x) =>
                    x.type === 'friend'
                      ? 'Amizade com ' + lookup(catalog.npcs, x.id).name + ' ≥ ' + x.value
                      : x.type === 'minStat'
                        ? labels[x.stat] + ' ≥ ' + x.value
                        : '',
                  )
                  .join(', ') || 'Recursos ou tempo insuficientes'}
              </small>
            )}
          </button>
        ))}
      </div>
    </Modal>
  )
}
