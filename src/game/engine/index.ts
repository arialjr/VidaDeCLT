import { rules } from '../balance'
import { catalog, lookup } from '../models/content'
import { stateSchema, type Game, type Command } from '../models/state'
import { hire } from '../systems/career'
import { play } from '../systems/combat'
import { post } from '../systems/economy'
import { resolve } from '../systems/events'
import { note } from '../systems/progress'
import { act, sleep, leave } from '../systems/routine'

export function createGame(
  name: string,
  avatar: number,
  seed: number,
  profile = catalog.profiles[0].id,
): Game {
  return stateSchema.parse({
    schemaVersion: 2,
    week: {},
    revision: 0,
    rngState: seed >>> 0,
    name,
    avatar,
    profile,
    day: 1,
    minute: rules.start,
    stats: { ...rules.initial, ...lookup(catalog.profiles, profile).stats },
    xp: 0,
    level: 1,
    points: 0,
    skills: [],
    equipment: [],
    job: null,
    earned: 0,
    cash: rules.cash,
    debt: 0,
    paid: 0,
    transactions: [],
    friends: Object.fromEntries(catalog.npcs.map((n) => [n.id, 0])),
    history: [],
    scheduled: [],
    pending: null,
    combat: null,
    lastMeeting: 0,
    coffees: 0,
    worked: 0,
    eventToday: false,
    gigs: 0,
    log: [
      {
        day: 1,
        minute: rules.start,
        message:
          'O currículo está pronto. Agora só falta a famosa primeira oportunidade com dois anos de experiência.',
      },
    ],
  })
}
function execute(s: Game, c: Command) {
  if (s.pending) return c.type === 'choose' && resolve(s, c.event, c.id)
  if (s.combat)
    return (
      (c.type === 'card' || c.type === 'simulate') && play(s, c.type === 'simulate' ? 'simulate' : c.id)
    )
  switch (c.type) {
    case 'hire':
      return catalog.companies.some((x) => x.id === c.id) && hire(s, c.id)
    case 'action':
      return act(s, c.id)
    case 'leave':
      return leave(s)
    case 'sleep':
      sleep(s)
      return true
    case 'skill': {
      const skill = catalog.skills.find((k) => k.id === c.id)
      if (
        !skill ||
        s.points < 1 ||
        s.skills.includes(c.id) ||
        (skill.requires && !s.skills.includes(skill.requires))
      )
        return false
      s.points--
      s.skills.push(c.id)
      note(s, 'Aprendeu ' + skill.name + '.')
      return true
    }
    case 'buy': {
      const item = catalog.equipment.find((k) => k.id === c.id)
      if (!item || s.cash < item.price || s.equipment.includes(c.id)) return false
      post(s, -item.price, item.name)
      s.equipment.push(c.id)
      note(s, item.name + ' equipado.')
      return true
    }
    default:
      return false
  }
}
// A rejected or stale command returns the original snapshot, including its RNG cursor.
export function reduce(game: Game, c: Command, expected = game.revision): Game {
  if (expected !== game.revision) return game
  const next = structuredClone(game)
  if (!execute(next, c)) return game
  next.revision++
  return next
}
