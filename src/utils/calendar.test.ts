import { describe, expect, it } from 'vitest'
import { gradeByIndex, monthDays, pickDay, shiftMonth } from './calendar'

describe('E001 기간을 고르는 달력', () => {
  it('1일의 요일만큼 비우고 그 달의 날짜를 모두 담는다', () => {
    const days = monthDays('2026-12') // 12월 1일은 화요일
    expect(days.slice(0, 3)).toEqual([null, null, '2026-12-01'])
    expect(days.at(-1)).toBe('2026-12-31')
    expect(monthDays('2028-02').at(-1)).toBe('2028-02-29')
  })
  it('해를 넘겨 옮긴다', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })
  it('두 번 누르면 순서와 관계없이 기간이 되고, 다음에는 새로 고른다', () => {
    const first = pickDay(undefined, '2026-12-10')
    expect(first).toEqual({ from: '2026-12-10', to: '2026-12-10', start: '2026-12-10' })
    expect(pickDay(first.start, '2026-12-03')).toEqual({ from: '2026-12-03', to: '2026-12-10', start: undefined })
    expect(pickDay(first.start, '2026-12-12')).toEqual({ from: '2026-12-10', to: '2026-12-12', start: undefined })
  })
  it('등급의 경계는 35점과 60점이다', () => {
    expect([34, 35, 59, 60].map(gradeByIndex)).toEqual(['STABLE', 'MILD', 'MILD', 'ANXIOUS'])
  })
})
