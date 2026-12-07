import { goals } from '../models/content'
import type { Game } from '../models/state'
import { grant, note } from './progress'
export const weekly = (s: Game) => goals[Math.floor((s.day - 1) / 7) % goals.length]
export function done(s: Game) {
  return Object.entries(weekly(s).targets).every(([key, count]) => (s.week[key] ?? 0) >= count)
}
export function track(s: Game, id: string) {
  if (done(s) || !Object.hasOwn(weekly(s).targets, id)) return
  s.week[id] = (s.week[id] ?? 0) + 1
  if (done(s)) {
    const goal = weekly(s),
      before = s.level
    grant(s, goal.xp)
    note(
      s,
      'Meta cumprida! ' +
        goal.title +
        ' · +' +
        goal.xp +
        ' XP base.' +
        (s.level > before ? ' Você subiu de nível!' : ''),
    )
  }
}
