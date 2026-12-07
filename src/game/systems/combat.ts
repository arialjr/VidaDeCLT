import { chance, clamp } from '../balance'
import type { Game } from '../models/state'
import { roll } from '../rng'
import { change, grant, note } from './progress'

export const cards = [
  { id: 'data', name: 'Apresentar evidências', impact: 28, cost: 20 },
  { id: 'english', name: 'Inglês corporativo', impact: 16, cost: 10 },
  { id: 'budget', name: 'Solicitar recursos', impact: 22, cost: 15 },
  { id: 'agree', name: 'Concordar estrategicamente', impact: 8, cost: -20 },
]
export const intents = [
  { line: '“Mas cadê os números?”', hit: 22, counter: 'data' },
  { line: '“Vamos pensar fora da caixa.”', hit: 27, counter: 'english' },
  { line: '“E se a gente cortar a verba?”', hit: 32, counter: 'budget' },
  { line: '“Você está discordando de mim?”', hit: 36, counter: 'agree' },
]
export const intent = (turn: number, day = 1) =>
  intents[(turn - 1 + Math.floor((day - 1) / 7)) % intents.length]
export const odds = (s: Game) =>
  chance((s.stats.competence + s.stats.charisma) / 2, 55, (s.stats.bossRep - 50) / 250)
export function begin(s: Game) {
  s.combat = {
    boss: 100,
    player: 100,
    patience: 80,
    turn: 1,
    log: 'Defenda seu projeto até a chefia ficar sem argumentos.',
  }
  s.lastMeeting = s.day
}
function end(s: Game, won: boolean) {
  s.combat = null
  change(s, won ? { performance: 9, bossRep: 12, mental: 6 } : { mental: -12, bossRep: -6 })
  grant(s, won ? 55 : 12)
  note(
    s,
    won
      ? 'Vitória na reunião! Projeto aprovado. Chefia +12, desempenho +9.'
      : 'Derrota na reunião. A chefia pediu um plano para planejar melhor. Chefia −6.',
  )
}
export function play(s: Game, id: string) {
  const b = s.combat
  if (!b) return false
  if (id === 'simulate') {
    end(s, roll(s) < odds(s))
    return true
  }
  const card = cards.find((c) => c.id === id)
  if (!card || card.cost > b.patience) return false
  const reply = intent(b.turn++, s.day)
  const counter = reply.counter === card.id
  b.patience = clamp(b.patience - card.cost, 0, 80)
  b.boss = clamp(b.boss - card.impact)
  if (!b.boss) {
    end(s, true)
    return true
  }
  const hit = counter ? 6 : reply.hit
  b.player = clamp(b.player - hit)
  b.log =
    (counter ? 'Boa resposta! ' : '') +
    'A chefia perdeu ' +
    card.impact +
    ' de credibilidade. Você perdeu ' +
    hit +
    '.'
  if (!b.player) end(s, false)
  return true
}
