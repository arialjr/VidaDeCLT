import { chance, rules } from '../balance'
import { events, lookup, type Choice, type Condition } from '../models/content'
import type { Game } from '../models/state'
import { roll } from '../rng'
import { weekday } from './clock'
import { post } from './economy'
import { bond, change, grant, note } from './progress'

export function meets(s: Game, conditions: Condition[]) {
  return conditions.every((c) => {
    switch (c.type) {
      case 'weekday':
        return weekday(s.day) === c.value
      case 'friend':
        return (s.friends[c.id] ?? 0) >= c.value
      case 'minStat':
        return s.stats[c.stat] >= c.value
    }
  })
}
export function eligible(s: Game, e: (typeof events)[number]) {
  return (
    (!e.company || s.job?.company === e.company) &&
    meets(s, e.conditions) &&
    !s.history.some((h) => h.event === e.id && s.day - h.day < e.cooldown)
  )
}
export function offer(s: Game, trigger: (typeof events)[number]['trigger']) {
  if (s.eventToday && trigger !== 'closing') return
  const pool = events.filter((e) => e.trigger === trigger && eligible(s, e))
  if (!pool.length) return
  if (trigger !== 'closing' && s.history.length && roll(s) > rules.eventChance) return
  let target = roll(s) * pool.reduce((sum, e) => sum + e.weight, 0)
  const event = pool.find((e) => (target -= e.weight) < 0)!
  s.pending = { event: event.id, draw: roll(s) }
  s.eventToday = true
}
export function canPick(s: Game, c: Choice) {
  return (
    meets(s, c.conditions) &&
    s.cash + c.cash >= 0 &&
    s.minute + c.minutes <= 1439 &&
    s.stats.energy + (c.stats.energy ?? 0) >= 0
  )
}
export function resolve(s: Game, event: string, id: string) {
  if (!s.pending || s.pending.event !== event) return false
  const story = lookup(events, event)
  const c = story.choices.find((c) => c.id === id)
  if (!c || !canPick(s, c)) return false
  s.minute += c.minutes
  if (c.test && s.pending.draw >= chance(s.stats[c.test.stat], c.test.difficulty)) {
    change(s, c.test.stats)
    note(s, c.test.failure)
  } else {
    change(s, c.stats)
    grant(s, c.xp)
    post(s, c.cash, story.title)
    if (c.bond) bond(s, c.bond.id, c.bond.value)
    if (c.delay) s.scheduled.push({ ...c.delay, due: s.day + c.delay.days })
    note(s, c.result)
  }
  s.history.unshift({ day: s.day, event, choice: id })
  s.history.length = Math.min(s.history.length, 60)
  s.pending = null
  return true
}
export function deliver(s: Game) {
  for (const e of s.scheduled.filter((e) => e.due <= s.day)) {
    change(s, e.stats)
    post(s, e.cash, e.result)
    note(s, e.result)
  }
  s.scheduled = s.scheduled.filter((e) => e.due > s.day)
}
