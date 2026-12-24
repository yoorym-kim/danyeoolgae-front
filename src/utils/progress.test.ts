import { describe, expect, it } from 'vitest'
import { buckets, evenMax, fill, niceMinutes, shortDate, smoothPath, splitRuns } from './progress'

const point = { sessions: 1, avgAnxietyOnsetSec: null, avgAnxietyIndex: 30, stableRatio: 1 }

describe('R006 주간 추세', () => {
  it('R006 주 단위는 이번 주를 포함한 월요일 8개다', () => {
    const keys = buckets('WEEK', Date.parse('2026-12-27T23:30:00+09:00')) // 일요일
    expect(keys).toHaveLength(8)
    expect(keys[0]).toBe('2026-11-02')
    expect(keys.at(-1)).toBe('2026-12-21')
  })

  it('R006 일 단위는 해를 넘겨도 이어진다', () => {
    const keys = buckets('DAY', Date.parse('2027-01-02T00:30:00+09:00')) // UTC로는 1월 1일
    expect(keys).toHaveLength(14)
    expect(keys[0]).toBe('2026-12-20')
    expect(keys.at(-1)).toBe('2027-01-02')
  })

  it('R006 기록이 없는 구간은 null이다', () => {
    const rows = fill(['2026-12-14', '2026-12-21'], [{ ...point, weekStart: '2026-12-21' }])
    expect(rows.map((r) => r.point?.avgAnxietyIndex ?? null)).toEqual([null, 30])
    expect(shortDate('2026-12-05')).toBe('12/5')
  })
})

describe('R006 추이 그래프의 세로축', () => {
  it('반으로 나눠도 분 단위로 떨어지게 올린다', () => {
    expect(niceMinutes(0)).toBe(120)
    expect(niceMinutes(420)).toBe(480)
    expect(niceMinutes(700)).toBe(1200)
  })
})

describe('R006 추세 선', () => {
  const dot = (i: number, x: number, y: number) => ({ i, x, y })
  it('기록이 없는 구간에서 선을 나눈다', () => {
    expect(splitRuns([dot(0, 0, 0), dot(1, 1, 1), dot(3, 3, 3)]).map((r) => r.map((d) => d.i))).toEqual([[0, 1], [3]])
    expect(splitRuns([])).toEqual([])
  })
  it('두 점 사이의 조절점 높이가 두 점과 같아 값이 넘치지 않는다', () => {
    expect(smoothPath([{ x: 0, y: 10 }, { x: 20, y: 50 }])).toBe('M0 10C10 10 10 50 20 50')
  })
})

describe('N006 영상을 다시 본 횟수', () => {
  it('N006 세로축 끝은 반으로 나눠도 정수인 짝수다', () => {
    expect([0, 1, 2, 3, 7].map(evenMax)).toEqual([2, 2, 2, 4, 8])
  })
})
