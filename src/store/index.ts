import { create } from 'zustand'
import { read, write } from '../persistence'
import { reduce } from '../game/engine'
import type { Command, Game } from '../game/models/state'

interface Session {
  game: Game | null
  busy: boolean
  menu: boolean
  error: string
  stamp?: string
  offline: boolean
}
export const useSession = create<Session>(() => ({
  game: null,
  busy: true,
  menu: true,
  error: '',
  offline: false,
}))
const set = useSession.setState
export async function load() {
  try {
    const { game, stamp, recovered } = await read()
    set({
      game,
      stamp,
      busy: false,
      menu: !game,
      error: recovered ? 'Partida anterior recuperada do backup.' : '',
    })
  } catch {
    set({
      busy: false,
      offline: true,
      error: 'Não foi possível ler o save. Jogue em memória e exporte antes de sair.',
    })
  }
}
export async function replace(game: Game | null) {
  const s = useSession.getState()
  if (s.busy) return false
  set({ busy: true })
  try {
    const stamp = s.offline ? undefined : await write(game, s.game, s.stamp)
    set({ game, stamp, busy: false, menu: !game })
    return true
  } catch (err) {
    set({
      busy: false,
      error:
        err instanceof Error && err.message.startsWith('Outra aba')
          ? err.message
          : 'Falha ao salvar. A última decisão não foi aplicada. Exporte seu progresso.',
    })
    return false
  }
}
export function send(command: Command, game: Game) {
  const s = useSession.getState()
  if (s.busy || game !== s.game) return
  const next = reduce(game, command)
  if (next !== game) void replace(next)
}
