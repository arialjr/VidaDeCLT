import { rules } from '../balance'
export const weekday = (day: number) => ((day - 1) % 7) + 1
export const month = (day: number) => Math.ceil(day / rules.month)
export const date = (day: number) => ((day - 1) % rules.month) + 1
export const dayName = (day: number) =>
  ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][weekday(day) - 1]
export const time = (minute: number) =>
  [Math.floor(minute / 60), minute % 60].map((x) => String(x).padStart(2, '0')).join(':')
export function finish(start: number, duration: number, office: boolean) {
  const end = start + duration
  return end + (office && start < rules.lunch && end >= rules.lunch ? 60 : 0)
}
