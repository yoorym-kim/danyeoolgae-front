import type { ProgressPoint, ProgressUnit } from '../types/report'

export const WINDOW: Record<ProgressUnit, number> = { WEEK: 8, DAY: 14 }

/** 현지 날짜를 YYYY-MM-DD로. toISOString은 UTC라 날짜가 밀릴 수 있다. */
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** 오늘까지의 모든 구간 시작일. 주 단위는 월요일부터다. */
export function buckets(unit: ProgressUnit, today: Date) {
  const step = unit === 'WEEK' ? 7 : 1
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (unit === 'WEEK') last.setDate(last.getDate() - ((last.getDay() + 6) % 7))
  return Array.from({ length: WINDOW[unit] }, (_, i) => {
    const d = new Date(last)
    d.setDate(d.getDate() - (WINDOW[unit] - 1 - i) * step)
    return isoDate(d)
  })
}

/** 기록이 없는 구간을 null로 채워 빈 기간이 그래프에 드러나게 한다. */
export function fill(keys: string[], points: ProgressPoint[]) {
  const byKey = new Map(points.map((p) => [p.weekStart ?? p.date, p]))
  return keys.map((key) => ({ key, point: byKey.get(key) ?? null }))
}

/** "2026-12-21" → "12/21" */
export const shortDate = (key: string) => key.slice(5).split('-').map(Number).join('/')
