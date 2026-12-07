import { rules } from '../balance'
import type { Game } from '../models/state'
import { month } from './clock'
import { note } from './progress'
const format = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export const money = (cents: number) => format.format(cents / 100)
export function post(s: Game, cents: number, label: string) {
  if (!cents) return
  const net = s.cash - s.debt + cents
  s.cash = Math.max(0, net)
  s.debt = Math.max(0, -net)
  s.transactions.unshift({ day: s.day, label, cents })
  s.transactions.length = Math.min(100, s.transactions.length)
}
export function payroll(s: Game) {
  const m = month(s.day)
  if (s.day % rules.month || m <= s.paid) return
  s.paid = m
  const salary = Math.round(s.earned / rules.month)
  post(s, salary, 'Salário • mês ' + m)
  post(s, -rules.expenses, 'Despesas • mês ' + m)
  note(
    s,
    'Mês ' +
      m +
      ' fechado. Salário ' +
      money(salary) +
      ' · Despesas ' +
      money(rules.expenses) +
      (s.debt ? ' · Dívida ' + money(s.debt) : ''),
  )
  s.earned = 0
}
