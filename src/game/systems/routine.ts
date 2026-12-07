import { rules } from '../balance'
import { actions, catalog, lookup, type Action, type Stat } from '../models/content'
import type { Game } from '../models/state'
import { finish, weekday } from './clock'
import { post, payroll } from './economy'
import { bond, change, grant, note } from './progress'
import { closeCareer } from './career'
import { deliver, offer } from './events'
import { begin } from './combat'
import { track } from './goals'

export function preview(s: Game, a: Action) {
  const stats = { ...a.stats }
  let minutes = a.minutes
  const perks = [
    ...catalog.skills.filter((k) => s.skills.includes(k.id)),
    ...catalog.equipment.filter((k) => s.equipment.includes(k.id)),
  ]
  for (const mod of perks.filter((k) => k.action === a.id)) {
    minutes += mod.minutes
    for (const key of Object.keys(mod.stats) as Stat[])
      stats[key] = (stats[key] ?? 0) + (mod.stats[key] ?? 0)
  }
  if (a.id === 'coffee' && s.coffees) stats.energy = 6
  if (s.stats.mental < 25 && a.period === 'office' && (stats.energy ?? 0) < 0) stats.energy! -= 8
  const office = !!s.job && weekday(s.day) <= 5
  const end = finish(s.minute, Math.max(1, minutes), office)
  let reason = ''
  if (a.period !== 'free' && !office) reason = 'Fora do expediente'
  else if (a.period === 'office' && end > rules.shiftEnd) reason = 'Sem tempo no expediente'
  else if (a.period === 'extra' && (s.minute < rules.shiftEnd || s.minute >= 1140))
    reason = 'Início entre 17h e 18h59'
  else if (a.period === 'free' && office && s.minute < rules.shiftEnd && a.id !== 'rest')
    reason = 'Disponível após as 17h'
  else if (end > rules.bedtime) reason = 'Passaria das 22h'
  else if (s.stats.energy + (stats.energy ?? 0) < 0) reason = 'Energia insuficiente'
  else if (a.id === 'coffee' && s.coffees >= 2) reason = 'Limite de 2 cafés'
  else if (a.id === 'gig' && s.gigs) reason = 'Um freela por dia'
  else if (a.id === 'meeting' && s.lastMeeting && s.day - s.lastMeeting < rules.meetingInterval)
    reason = 'Volta no dia ' + (s.lastMeeting + rules.meetingInterval)
  return { minutes, end, reason, stats }
}
export function act(s: Game, id: string) {
  const a = actions.find((a) => a.id === id)
  if (!a) return false
  const { end, stats, reason } = preview(s, a)
  if (reason) return false
  const before = s.minute
  s.minute = end
  if (before < rules.lunch && end >= rules.lunch && s.job && weekday(s.day) <= 5)
    note(s, 'Almoço incluído · 12h às 13h.')
  change(s, stats)
  grant(s, a.xp)
  post(s, a.cash, a.name)
  note(s, a.result)
  track(s, id)
  if (id === 'coffee') s.coffees++
  if (id === 'talk' && s.job) bond(s, lookup(catalog.companies, s.job.company).peer, 6)
  if (id === 'gig') s.gigs++
  if (['work', 'fix', 'meeting', 'overtime'].includes(id)) s.worked++
  if (id === 'meeting') begin(s)
  else if (a.period === 'office' && before < 1018 && end >= 1018 && weekday(s.day) === 5)
    offer(s, 'closing')
  else if (a.period !== 'extra' && id !== 'rest') offer(s, a.period)
  return true
}
export function leave(s: Game) {
  if (!s.job || s.minute >= rules.shiftEnd || weekday(s.day) > 5) return false
  s.minute = rules.shiftEnd
  note(s, 'Ponto batido. Agora o tempo é seu.')
  offer(s, 'closing')
  return true
}
export function sleep(s: Game) {
  closeCareer(s)
  payroll(s)
  s.day++
  s.minute = rules.start
  s.eventToday = false
  s.coffees = 0
  s.worked = 0
  s.gigs = 0
  if (weekday(s.day) === 1) s.week = {}
  change(s, rules.sleep)
  deliver(s)
}
