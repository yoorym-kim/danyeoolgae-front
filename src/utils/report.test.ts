import { describe, expect, it } from 'vitest'
import { dateTime, deltaText, duration, gradeOf, GRADES, percent } from './report'

describe('R005 등급', () => {
  it('R005 등급마다 기호와 이름이 달라 색 없이도 구분된다', () => {
    const all = Object.values(GRADES)
    expect(new Set(all.map((g) => g.symbol)).size).toBe(4)
    expect(new Set(all.map((g) => g.label)).size).toBe(4)
  })

  it('S006 등급이 null이거나 모르는 값이면 표시하지 않는다', () => {
    expect(gradeOf(null)).toBeNull()
    expect(gradeOf(undefined)).toBeNull()
    expect(gradeOf('toString')).toBeNull()
    expect(gradeOf('UNKNOWN')?.label).toBe('판단 불가')
  })
})

describe('R009 세션 리포트 표시', () => {
  it('S006 시간대 없는 서버 시각은 기기 시간대와 무관하게 한국 시각으로 보인다', () => {
    expect(dateTime('2026-12-22T10:30:00')).toContain('10:30')
    expect(dateTime('2026-12-22T01:30:00Z')).toContain('10:30')
    expect(dateTime(undefined)).toBe('')
  })

  it('R009 지표와 시간을 읽기 쉽게 바꾼다', () => {
    expect(percent(0.456)).toBe('46%')
    expect(percent(1.4)).toBe('100%')
    expect(duration(45)).toBe('45초')
    expect(duration(120)).toBe('2분')
    expect(duration(125)).toBe('2분 5초')
  })

  it('R009 이전 기록과의 차이를 방향과 함께 말한다', () => {
    expect(deltaText(-5)).toContain('▼ 5점 낮아요')
    expect(deltaText(3)).toContain('▲ 3점 높아요')
    expect(deltaText(0)).toContain('같아요')
    expect(deltaText(null)).toContain('비교할 수 없어요')
  })
})
