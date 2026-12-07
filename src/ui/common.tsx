import { useEffect, useRef, useId, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { labels, type Stat } from '../game/models/content'
import type { Stats } from '../game/models/state'
import { money } from '../game/systems/economy'
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null),
    label = useId()
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={label}
      onCancel={(e) => {
        e.preventDefault()
        close?.()
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 id={label}>{title}</h2>
        {close && (
          <button className="icon" aria-label="Fechar" onClick={close}>
            <X />
          </button>
        )}
      </div>
      {children}
    </dialog>
  )
}
export function Meter({
  label,
  value,
  max = 100,
  tint = 'yellow',
}: {
  label: string
  value: number
  max?: number
  tint?: string
}) {
  return (
    <div className={'meter ' + tint}>
      <div className="flex justify-between gap-2">
        <span>{label}</span>
        <b>
          {value}
          {max !== 100 || label === 'XP' ? ' / ' + max : ''}
        </b>
      </div>
      <progress aria-label={label} value={value} max={max} />
    </div>
  )
}
export function effects(stats: Partial<Stats>, cash = 0, xp = 0) {
  const list = (Object.keys(stats) as Stat[])
    .filter((k) => stats[k])
    .map((k) => labels[k] + ' ' + (stats[k]! > 0 ? '+' : '') + stats[k])
  if (cash) list.push((cash > 0 ? '+' : '') + money(cash))
  if (xp) list.push('+' + xp + ' XP')
  return list.join(' · ')
}
export function duration(m: number) {
  return [m >= 60 ? Math.floor(m / 60) + 'h' : '', m % 60 ? (m % 60) + 'min' : '']
    .filter(Boolean)
    .join(' ')
}
export function Avatar({ index }: { index: number }) {
  const [hair, skin, shirt] = [
    ['#482532', '#f7ae72', '#64a2ea'],
    ['#221c32', '#bd7047', '#f27d83'],
    ['#d87837', '#ffd2a1', '#81c395'],
    ['#272338', '#925038', '#b59cf1'],
  ][index]
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="54" shapeRendering="crispEdges">
      <path fill={shirt} d="M2 16v-2h2v-1h8v1h2v2z" />
      <path fill={hair} d="M3 5V3h1V2h2V1h5v1h2v2h1v6h-1v2H3z" />
      <path fill={skin} d="M4 6h8v2h1v2h-1v1h-2v2H6v-2H4v-1H3V8h1z" />
      <path
        fill={hair}
        d={
          [
            'M4 4h8v2h-2V5H8v2H4z',
            'M2 5V3h2V1h2v1h4V1h2v2h2v4h-3V5H7v1H5v2H2z',
            'M3 7V4h2V2h7v2h1v3h-2V5H8v1H6v1z',
            'M3 5V3h10v3h-2V5z',
          ][index]
        }
      />
      <path fill="#261b2b" d="M5 7h1v2H5zm5 0h1v2h-1zm-3 3h2v1H7z" />
      {index > 1 && (
        <path fill="none" stroke="#303149" strokeWidth=".6" d="M4 7h3v2H4zm5 0h3v2H9zM7 8h2" />
      )}
      <path fill="white" d="M5 12h2v1h2v-1h2v2H9v1H7v-1H5z" />
    </svg>
  )
}
