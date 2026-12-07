import { openDB } from 'idb'
import { stateSchema, type Game } from '../game/models/state'
import { catalog } from '../game/models/content'
export const limit = 1024 * 1024
export function migrate(input: unknown): Game {
  if (input && typeof input === 'object' && 'schemaVersion' in input && input.schemaVersion === 0) {
    input = { revision: 0, equipment: [], skills: [], ...input, schemaVersion: 1 }
  }
  if (input && typeof input === 'object' && 'schemaVersion' in input && input.schemaVersion === 1) {
    input = { week: {}, ...input, schemaVersion: 2 }
  }
  const s = stateSchema.parse(input)
  for (const npc of catalog.npcs) s.friends[npc.id] ??= 0
  return s
}
export async function parseFile(file: File) {
  if (file.size > limit) throw Error('O arquivo ultrapassa 1 MB.')
  try {
    return migrate(JSON.parse(await file.text()))
  } catch {
    throw Error('Arquivo inválido ou incompatível. Seu progresso foi preservado.')
  }
}
export function download(game: Game) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(game)], { type: 'application/json' }))
  link.download = 'clt-dia-' + game.day + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
const db = () =>
  openDB('clt-simulator', 1, {
    upgrade(d) {
      d.createObjectStore('saves')
    },
  })
export async function read() {
  const d = await db()
  try {
    const t = d.transaction('saves')
    const [main, backup, stamp] = await Promise.all(
      ['main', 'backup', 'stamp'].map((k) => t.store.get(k)),
    )
    if (main == null) return { game: null, stamp, recovered: false }
    try {
      return { game: migrate(main), stamp, recovered: false }
    } catch {
      return { game: migrate(backup), stamp, recovered: true }
    }
  } finally {
    d.close()
  }
}
export async function write(next: Game | null, previous: Game | null, stamp: string | undefined) {
  if (next) stateSchema.parse(next)
  const d = await db()
  try {
    const t = d.transaction('saves', 'readwrite')
    if ((await t.store.get('stamp')) !== stamp)
      throw Error('Outra aba alterou o jogo. Recarregue esta página.')
    const token = crypto.randomUUID()
    if (next) {
      if (previous) await t.store.put(previous, 'backup')
      await t.store.put(next, 'main')
    } else await t.store.clear()
    await t.store.put(token, 'stamp')
    await t.done
    return token
  } finally {
    d.close()
  }
}
