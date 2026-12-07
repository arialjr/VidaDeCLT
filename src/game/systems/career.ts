import { rules } from '../balance'
import { catalog, lookup } from '../models/content'
import type { Game } from '../models/state'
import { weekday } from './clock'
import { change, note } from './progress'
export const role = (s: Game) => (s.job ? lookup(catalog.roles, s.job.role) : null)
export function score({ stats: p }: Game) {
  return (
    (35 * p.performance + 25 * p.competence + 20 * p.bossRep + 10 * p.networking + 10 * p.technicalRep) /
    100
  )
}
export function hire(s: Game, id: string) {
  const company = lookup(catalog.companies, id)
  if (s.job || !company.vacancies || s.minute > 1260) return false
  s.job = { company: id, role: company.entry, since: s.day, warning: 0 }
  s.minute += 60
  s.stats.performance = 50
  s.stats.bossRep = 50
  s.stats.hrSuspicion = 10
  note(s, 'Contratado! Seu primeiro desafio é descobrir a senha do Wi-Fi.')
  return true
}
export function closeCareer(s: Game) {
  const job = s.job,
    position = role(s)
  if (!job || !position) return
  // Accumulate the full monthly rate for each active day, divide only at closing.
  s.earned += position.salary
  if (weekday(s.day) <= 5) {
    if (!s.worked && s.day !== job.since) change(s, { performance: -9, bossRep: -3, hrSuspicion: 5 })
    if (s.stats.performance < 20 || s.stats.hrSuspicion >= 90) {
      if (job.warning === 2) {
        s.job = null
        note(
          s,
          'Demissão. Seu crachá parou de funcionar antes do aviso. Procure uma vaga para recomeçar.',
        )
        return
      }
      job.warning = (job.warning + 1) as 1 | 2
      note(
        s,
        job.warning === 1
          ? 'Feedback da chefia. Trabalhe para recuperar desempenho e reduzir suspeita.'
          : 'Advertência final! Recupere desempenho e reduza suspeita amanhã.',
      )
    } else job.warning = 0
  }
  if (
    s.day % rules.month === 0 &&
    position.next &&
    s.day - job.since + 1 >= rules.promotionDays &&
    s.stats.performance >= 70 &&
    score(s) >= rules.promotionScore &&
    lookup(catalog.companies, job.company).vacancies
  ) {
    job.role = position.next
    job.since = s.day + 1
    note(s, 'Promoção! Agora você é ' + role(s)?.name + '. Desta vez veio aumento junto.')
  }
}
