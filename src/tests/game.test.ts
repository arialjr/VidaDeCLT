import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { it, expect } from 'vitest'
import { createGame, reduce } from '../game/engine'
import { events, lookup, validateCatalog, actions } from '../game/models/content'
import { stateSchema, type Game } from '../game/models/state'
import { roll } from '../game/rng'
import { eligible, canPick } from '../game/systems/events'
import { finish, weekday, date, month } from '../game/systems/clock'
import { payroll, post } from '../game/systems/economy'
import { bond, grant, change } from '../game/systems/progress'
import { intent } from '../game/systems/combat'
import { preview } from '../game/systems/routine'
import { migrate, read, write, parseFile, limit } from '../persistence'

const fresh = () => createGame('Cris', 1, 321)
const hire = (g: Game) => reduce(g, { type: 'hire', id: 'gambiarra' })
const act = (g: Game, id: string) => reduce(g, { type: 'action', id })
const sleep = (g: Game) => reduce(g, { type: 'sleep' })
function choose(g: Game) {
  if (!g.pending) return g
  const e = lookup(events, g.pending.event)
  const choice = e.choices.find(
    (c) => canPick(g, c) && c.cash >= 0 && !c.minutes && (c.stats.energy ?? 0) >= 0,
  )!
  return reduce(g, { type: 'choose', event: e.id, id: choice.id })
}
it('validates references and every story has an exit at zero energy and cash', () => {
  validateCatalog()
  const g = fresh()
  g.stats.energy = 0
  g.cash = 0
  g.minute = 1439
  for (const event of events) expect(event.choices.some((c) => canPick(g, c))).toBe(true)
})
it('keeps seven-day weeks and includes lunch only once', () => {
  expect([weekday(1), weekday(7), weekday(8), date(31), month(30), month(31)]).toEqual([
    1, 7, 1, 1, 1, 2,
  ])
  expect(finish(480, 240, true)).toBe(780)
  expect(finish(780, 240, true)).toBe(1020)
  expect(finish(480, 240, false)).toBe(720)
})
it('does not mutate snapshots or accept stale commands', () => {
  const g = fresh()
  const next = hire(g)
  expect(g).toEqual(fresh())
  expect(next.job).toBeTruthy()
  expect(reduce(next, { type: 'sleep' }, 0)).toBe(next)
  expect(act(g, 'work')).toBe(g)
})
it('limits meters, bonds, multi-level XP and spending', () => {
  const g = fresh()
  change(g, { energy: 80, mental: -90 })
  bond(g, 'beto', -120)
  grant(g, 400)
  expect([g.stats.energy, g.stats.mental, g.friends.beto, g.level, g.points, g.xp]).toEqual([
    100, 0, -100, 4, 3, 10,
  ])
  g.cash = 0
  expect(reduce(g, { type: 'buy', id: 'fone' })).toBe(g)
  post(g, -4000, 'Conta')
  post(g, 4500, 'Freela')
  expect([g.cash, g.debt]).toEqual([500, 0])
})
it('checks skill prerequisites, equipment and diminishing returns', () => {
  const g = hire(fresh())
  g.points = 2
  expect(reduce(g, { type: 'skill', id: 'limites' })).toBe(g)
  const trained = reduce(g, { type: 'skill', id: 'excel' })
  expect(preview(trained, lookup(actions, 'work')).minutes).toBe(210)
  let s = reduce(trained, { type: 'buy', id: 'caneca' })
  const coffee = lookup(actions, 'coffee')
  expect(preview(s, coffee).stats.energy).toBe(21)
  s = choose(act(s, 'coffee'))
  expect(preview(s, coffee).stats.energy).toBe(6)
  s = choose(act(s, 'coffee'))
  expect(act(s, 'coffee')).toBe(s)
})
it('replays seeded events and blocks double resolution and time skips', () => {
  const a = hire(fresh()),
    b = hire(fresh())
  expect(Array.from({ length: 20 }, () => roll(a))).toEqual(Array.from({ length: 20 }, () => roll(b)))
  const g = act(a, 'work')
  expect(g).toEqual(act(b, 'work'))
  expect(g.pending).toBeTruthy()
  expect(sleep(g)).toBe(g)
  const next = choose(g),
    h = next.history[0],
    e = lookup(events, h.event)
  expect(reduce(next, { type: 'choose', event: e.id, id: h.choice })).toBe(next)
  expect(eligible(next, e)).toBe(false)
  next.day += e.cooldown
  expect(eligible(next, e)).toBe(true)
})
it('reserves Friday and delivers delayed consequences once', () => {
  const g = hire(fresh())
  g.day = 5
  g.minute = 780
  g.eventToday = true
  const late = act(g, 'work')
  expect(late.pending?.event).toBe('sexta')
  let s = reduce(late, { type: 'choose', event: 'sexta', id: 'script' })
  expect(s.scheduled).toHaveLength(1)
  s = sleep(sleep(sleep(s)))
  expect(s.scheduled).toHaveLength(0)
  expect(s.log[0].message).toContain('14 planilhas')
})
it('prorates payroll, closes exactly once and rolls debts forward', () => {
  let g = fresh()
  for (let i = 1; i < 16; i++) g = sleep(g)
  g = hire(g)
  while (g.day <= 30) {
    if (weekday(g.day) <= 5) g = choose(act(g, 'work'))
    g = sleep(g)
  }
  expect(g.transactions.find((t) => t.label.startsWith('Salário'))?.cents).toBe(60000)
  expect(g.transactions.filter((t) => t.label.startsWith('Despesas'))).toHaveLength(1)
  const before = g.cash
  g.day = 30
  payroll(g)
  expect(g.cash).toBe(before)
})
it('supports a 60-day career with promotion and a higher third paycheck', () => {
  let g = hire(fresh())
  for (let d = 1; d <= 90; d++) {
    if (weekday(d) <= 5) g = choose(act(g, 'work'))
    g = sleep(g)
    stateSchema.parse(g)
    if (d === 59) expect(g.job?.role).toBe('intern')
    if (d === 60) expect(g.job?.role).toBe('assistant')
  }
  expect(g.transactions.filter((t) => t.label.startsWith('Salário')).map((t) => t.cents)).toEqual([
    180000, 120000, 120000,
  ])
})
it('gives feedback and warning before firing and allows rehiring', () => {
  let g = hire(fresh())
  g.stats.performance = 0
  g.day = 2
  g = sleep(g)
  expect(g.job?.warning).toBe(1)
  g = sleep(g)
  expect(g.job?.warning).toBe(2)
  g = sleep(g)
  expect(g.job).toBeNull()
  expect(hire(g).job).toBeTruthy()
})
it('finishes a meeting with counters or loses by agreeing all the time', () => {
  const g = act(hire(fresh()), 'meeting')
  expect(sleep(g)).toBe(g)
  let s = g
  for (let turn = 0; s.combat && turn < 10; turn++)
    s = reduce(s, { type: 'card', id: intent(s.combat.turn).counter })
  expect(s.log[0].message).toContain('Vitória')
  s = structuredClone(g)
  s.combat!.patience = 0
  expect(reduce(s, { type: 'card', id: 'data' })).toBe(s)
  s = reduce(s, { type: 'card', id: 'agree' })
  expect(s.combat?.patience).toBe(20)
  for (let i = 0; s.combat && i < 10; i++) s = reduce(s, { type: 'card', id: 'agree' })
  expect(s.log[0].message).toContain('Derrota')
  expect(reduce(g, { type: 'simulate' }).combat).toBeNull()
})
it('rotates weekly goals without paying twice and advances to leisure', () => {
  let g = hire(fresh())
  g = choose(act(g, 'work'))
  g = reduce(g, { type: 'leave' })
  expect(g.minute).toBe(1020)
  expect(reduce(g, { type: 'leave' })).toBe(g)
  g = choose(act(sleep(g), 'work'))
  g = act(g, 'meeting')
  expect(g.log[0].message).toContain('Meta cumprida')
  g = reduce(g, { type: 'simulate' })
  g = choose(act(sleep(g), 'work'))
  expect(g.log.filter((l) => l.message.includes('Meta cumprida'))).toHaveLength(1)
  while (g.day < 8) g = sleep(g)
  expect(g.week).toEqual({})
  const v1 = { ...g, schemaVersion: 1, week: undefined }
  expect(migrate(JSON.parse(JSON.stringify(v1)))).toEqual(g)
})
it('validates imports and migrates the initial development schema', async () => {
  const old = { ...fresh(), schemaVersion: 0, equipment: undefined, skills: undefined }
  expect(migrate(JSON.parse(JSON.stringify(old)))).toEqual(fresh())
  await expect(parseFile(new File(['{}'], 'x'))).rejects.toThrow()
  await expect(parseFile(new File([new Uint8Array(limit + 1)], 'x'))).rejects.toThrow()
  expect(() => migrate({ ...fresh(), cash: 1.2 })).toThrow()
})
it('recovers the prior snapshot, detects stale tabs and clears both slots', async () => {
  const g = fresh(),
    next = hire(g)
  const first = await write(g, null, undefined)
  const second = await write(next, g, first)
  await expect(write(g, g, first)).rejects.toThrow('Outra aba')
  expect((await read()).game).toEqual(next)
  const d = await openDB('clt-simulator', 1)
  await d.put('saves', {}, 'main')
  d.close()
  expect(await read()).toMatchObject({ game: g, recovered: true })
  await write(null, g, second)
  expect((await read()).game).toBeNull()
})
