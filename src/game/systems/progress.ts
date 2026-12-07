import { clamp, xpNeeded } from '../balance'
import { catalog, lookup, type Stat } from '../models/content'
import type { Game, Stats } from '../models/state'
export function note(s: Game, message: string) {
  s.log.unshift({ day: s.day, minute: s.minute, message })
  s.log.length = Math.min(50, s.log.length)
}
export function change(s: Game, deltas: Partial<Stats>) {
  for (const key of Object.keys(deltas) as Stat[]) {
    const old = s.stats[key]
    s.stats[key] = clamp(old + (deltas[key] ?? 0))
    if (key === 'bossRep' && s.job)
      bond(s, lookup(catalog.companies, s.job.company).boss, s.stats[key] - old)
  }
}
export function bond(s: Game, id: string, value: number) {
  if (id in s.friends) s.friends[id] = clamp(s.friends[id] + value, -100, 100)
}
export function grant(s: Game, xp: number) {
  s.xp += Math.round(xp * (1 + lookup(catalog.profiles, s.profile).xpBonus))
  while (s.xp >= xpNeeded(s.level)) {
    s.xp -= xpNeeded(s.level++)
    s.points++
    note(s, 'Nível ' + s.level + '! Você ganhou 1 ponto de habilidade.')
  }
}
