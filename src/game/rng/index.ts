// Mulberry32. The cursor is part of the snapshot, including unresolved decisions.
export function roll(s: { rngState: number }) {
  s.rngState = (s.rngState + 0x6d2b79f5) >>> 0
  let x = s.rngState
  x = Math.imul(x ^ (x >>> 15), x | 1)
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
