import type { ProgressPoint, ProgressUnit } from '../types/report'
import { toKst } from './kst'

export const WINDOW: Record<ProgressUnit, number> = { WEEK: 8, DAY: 14 }

/** 오늘(한국 날짜)까지의 모든 구간 시작일. 주 단위는 월요일부터다. */
export function buckets(unit: ProgressUnit, now: number) {
  const step = unit === 'WEEK' ? 7 : 1
  // 한국 날짜를 UTC 자정으로 두고 계산하면 기기 시간대의 영향이 없다.
  const last = new Date(`${toKst(now).slice(0, 10)}T00:00:00Z`)
  if (unit === 'WEEK') last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() + 6) % 7))
  return Array.from({ length: WINDOW[unit] }, (_, i) => {
    const d = new Date(last)
    d.setUTCDate(d.getUTCDate() - (WINDOW[unit] - 1 - i) * step)
    return d.toISOString().slice(0, 10)
  })
}

/** 기록이 없는 구간을 null로 채워 빈 기간이 그래프에 드러나게 한다. */
export function fill(keys: string[], points: ProgressPoint[]) {
  const byKey = new Map(points.map((p) => [p.weekStart ?? p.date, p]))
  return keys.map((key) => ({ key, point: byKey.get(key) ?? null }))
}

/** "2026-12-21" → "12/21" */
export const shortDate = (key: string) => key.slice(5).split('-').map(Number).join('/')

/** 세로축 끝을 반으로 나눠도 분 단위로 떨어지는 값으로 올린다. 10분을 넘으면 10분, 아니면 2분 단위. */
export function niceMinutes(maxSeconds: number) {
  const step = maxSeconds > 600 ? 600 : 120
  return Math.max(Math.ceil(maxSeconds / step), 1) * step
}
