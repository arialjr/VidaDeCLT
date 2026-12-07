import { z } from 'zod'
import raw from '../content/catalog.json'
import stories from '../content/events.json'
import goalsJson from '../content/goals.json'
import routine from '../content/actions.json'

export const labels = {
  competence: 'Competência',
  charisma: 'Carisma',
  networking: 'Contatos',
  cunning: 'Malandragem',
  resilience: 'Resistência',
  energy: 'Energia',
  mental: 'Saúde mental',
  health: 'Saúde física',
  performance: 'Desempenho',
  technicalRep: 'Rep. técnica',
  bossRep: 'Chefia',
  hrSuspicion: 'Suspeita do RH',
  satisfaction: 'Satisfação',
}
export type Stat = keyof typeof labels
export const stat = z.enum(Object.keys(labels) as Stat[])
export const id = z.string().regex(/^[a-z][a-z0-9_]{0,45}$/)
export const text = z.string().trim().min(1).max(400)
export const meter = z.int().min(0).max(100)
export const delta = z.partialRecord(stat, z.int().min(-100).max(100))
const base = { id, name: text }
const mod = {
  ...base,
  description: text,
  action: id,
  minutes: z.int().min(-120).max(120).default(0),
  stats: delta.default({}),
}
export const actions = z
  .array(
    z.strictObject({
      ...base,
      minutes: z.int().positive().max(480),
      period: z.enum(['office', 'free', 'extra']),
      stats: delta,
      xp: z.int().nonnegative(),
      cash: z.int(),
      result: text,
    }),
  )
  .parse(routine)
export type Action = (typeof actions)[number]
export const goals = z
  .array(
    z.strictObject({
      id,
      title: text,
      targets: z.record(id, z.int().positive()),
      xp: z.int().positive(),
    }),
  )
  .min(1)
  .parse(goalsJson)
export const catalog = z
  .strictObject({
    profiles: z
      .array(
        z.strictObject({
          ...base,
          description: text,
          xpBonus: z.number().min(0).max(1),
          stats: z.strictObject({
            competence: meter,
            charisma: meter,
            networking: meter,
            cunning: meter,
            resilience: meter,
          }),
        }),
      )
      .min(1),
    companies: z
      .array(
        z.strictObject({
          ...base,
          sector: text,
          culture: text,
          entry: id,
          boss: id,
          peer: id,
          vacancies: z.boolean(),
        }),
      )
      .min(1),
    roles: z.array(z.strictObject({ ...base, salary: z.int().positive(), next: id.optional() })),
    npcs: z.array(z.strictObject({ ...base, role: text, trait: text, company: id })),
    skills: z.array(z.strictObject({ ...mod, requires: id.optional() })),
    equipment: z.array(z.strictObject({ ...mod, price: z.int().positive() })),
  })
  .parse(raw)
const condition = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('weekday'), value: z.int().min(1).max(7) }),
  z.strictObject({ type: z.literal('minStat'), stat, value: meter }),
  z.strictObject({ type: z.literal('friend'), id, value: z.int().min(-100).max(100) }),
])
export type Condition = z.infer<typeof condition>
const conditions = z.array(condition).default([])
export const delayed = z.strictObject({
  days: z.int().min(1).max(365),
  result: text,
  stats: delta,
  cash: z.int(),
})
const choice = z.strictObject({
  id,
  label: text,
  result: text,
  stats: delta,
  minutes: z.int().min(0).max(360).default(0),
  cash: z.int().default(0),
  xp: z.int().nonnegative().default(0),
  conditions,
  bond: z.strictObject({ id, value: z.int().min(-100).max(100) }).optional(),
  delay: delayed.optional(),
  test: z.strictObject({ stat, difficulty: meter, failure: text, stats: delta }).optional(),
})
export type Choice = z.infer<typeof choice>
export const events = z
  .array(
    z.strictObject({
      id,
      title: text,
      description: text,
      rarity: text,
      trigger: z.enum(['office', 'free', 'closing']),
      company: id.optional(),
      weight: z.int().positive(),
      cooldown: z.int().positive(),
      conditions,
      choices: z.array(choice).min(2),
    }),
  )
  .parse(stories)
export function lookup<T extends { id: string }>(list: T[], key: string) {
  const row = list.find((item) => item.id === key)
  if (!row) throw Error('Referência desconhecida: ' + key)
  return row
}
function unique(rows: { id: string }[]) {
  if (new Set(rows.map((r) => r.id)).size !== rows.length) throw Error('IDs repetidos')
}
export function validateCatalog() {
  for (const rows of [...Object.values(catalog), events, actions, goals]) unique(rows)
  for (const goal of goals) for (const key of Object.keys(goal.targets)) lookup(actions, key)
  for (const c of catalog.companies) {
    lookup(catalog.roles, c.entry)
    for (const key of [c.boss, c.peer]) {
      if (lookup(catalog.npcs, key).company !== c.id) throw Error('Vínculo inválido de NPC em ' + c.id)
    }
  }
  for (const n of catalog.npcs) lookup(catalog.companies, n.company)
  for (const role of catalog.roles) if (role.next) lookup(catalog.roles, role.next)
  for (const m of [...catalog.skills, ...catalog.equipment]) lookup(actions, m.action)
  for (const skill of catalog.skills) if (skill.requires) lookup(catalog.skills, skill.requires)
  for (const e of events) {
    unique(e.choices)
    if (e.company) lookup(catalog.companies, e.company)
    if (
      !e.choices.some(
        (c) => !c.conditions.length && !c.minutes && c.cash >= 0 && (c.stats.energy ?? 0) >= 0,
      )
    )
      throw Error('Evento sem saída gratuita: ' + e.id)
    for (const c of e.choices) {
      if (c.bond) lookup(catalog.npcs, c.bond.id)
      for (const x of [...c.conditions, ...e.conditions])
        if (x.type === 'friend') lookup(catalog.npcs, x.id)
    }
  }
}
validateCatalog()
