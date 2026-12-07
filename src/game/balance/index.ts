export const rules = {
  start: 480,
  lunch: 720,
  shiftEnd: 1020,
  bedtime: 1320,
  month: 30,
  cash: 150000,
  expenses: 80000,
  promotionDays: 60,
  promotionScore: 70,
  initial: {
    energy: 85,
    mental: 75,
    health: 85,
    satisfaction: 65,
    performance: 50,
    technicalRep: 50,
    bossRep: 50,
    hrSuspicion: 10,
  },
  sleep: { energy: 50, mental: 10, health: 2, hrSuspicion: -2 },
  eventChance: 0.48,
  meetingInterval: 7,
} as const
export const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n))
export const xpNeeded = (level: number) => 100 + 50 * (level - 1)
export const chance = (attribute: number, difficulty: number, bonus = 0) =>
  clamp(0.5 + (attribute - difficulty) / 120 + bonus, 0.05, 0.95)
