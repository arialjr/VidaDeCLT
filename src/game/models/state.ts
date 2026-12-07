import { z } from 'zod'
import { actions, catalog, delayed, events, id, meter, stat, text } from './content'
import { rules, xpNeeded } from '../balance'
const count = z.int().nonnegative(),
  day = z.int().positive(),
  minute = z.int().min(0).max(1439)
const ref = (rows: { id: string }[]) => id.refine((s) => rows.some((r) => r.id === s))
const unique = (rows: { id: string }[]) => z.array(ref(rows)).refine((a) => new Set(a).size === a.length)
export const playerName = z.string().trim().min(1).max(24)
export const stateSchema = z
  .strictObject({
    schemaVersion: z.literal(2),
    week: z.record(ref(actions), count),
    rngState: count.max(4294967295),
    revision: count,
    day,
    minute,
    name: playerName,
    avatar: count.max(3),
    profile: ref(catalog.profiles),
    stats: z.record(stat, meter),
    level: day,
    xp: count,
    points: count,
    skills: unique(catalog.skills),
    equipment: unique(catalog.equipment),
    job: z
      .strictObject({
        company: ref(catalog.companies),
        role: ref(catalog.roles),
        since: day,
        warning: count.max(2),
      })
      .nullable(),
    earned: count,
    cash: count,
    debt: count,
    paid: count,
    transactions: z.array(z.strictObject({ day, label: text, cents: z.int() })).max(100),
    friends: z.record(ref(catalog.npcs), z.int().min(-100).max(100)),
    history: z.array(z.strictObject({ day, event: ref(events), choice: id })).max(60),
    scheduled: z.array(delayed.extend({ due: day })).max(100),
    pending: z.strictObject({ event: ref(events), draw: z.number().min(0).lt(1) }).nullable(),
    combat: z
      .strictObject({
        player: meter.min(1),
        boss: meter.min(1),
        patience: meter.max(80),
        turn: day,
        log: text,
      })
      .nullable(),
    lastMeeting: count,
    coffees: count,
    worked: count,
    eventToday: z.boolean(),
    gigs: count,
    log: z.array(z.strictObject({ day, minute, message: text })).max(50),
  })
  .refine(
    (s) =>
      !(s.pending && s.combat) &&
      s.paid === Math.floor((s.day - 1) / rules.month) &&
      (!s.job || s.job.since <= s.day) &&
      (!s.combat || !!s.job) &&
      s.xp < xpNeeded(s.level) &&
      s.minute >= rules.start &&
      s.lastMeeting <= s.day &&
      s.history.every(
        (h) =>
          h.day <= s.day && events.find((e) => e.id === h.event)?.choices.some((c) => c.id === h.choice),
      ),
  )
export type Game = z.infer<typeof stateSchema>
export type Stats = Game['stats']
export type Command =
  | { type: 'action' | 'hire' | 'skill' | 'buy' | 'card'; id: string }
  | { type: 'choose'; event: string; id: string }
  | { type: 'sleep' }
  | { type: 'simulate' }
  | { type: 'leave' }
