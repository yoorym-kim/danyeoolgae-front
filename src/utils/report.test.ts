import { describe, expect, it } from 'vitest'
import { dateTime, deltaText, duration, gradeOf, GRADES, percent, timingTexts, visibleText } from './report'

describe('R005 등급', () => {
  it('R005 등급마다 기호와 이름이 달라 색 없이도 구분된다', () => {
    const all = Object.values(GRADES)
    expect(new Set(all.map((g) => g.symbol)).size).toBe(4)
    expect(new Set(all.map((g) => g.label)).size).toBe(4)
  })

  it('R005 MILD는 요구사항정의서와 같이 경미로 표시한다', () => {
    expect(GRADES.MILD.label).toBe('경미')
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
    expect(duration(119.6)).toBe('2분')
    expect(duration(3600)).toBe('1시간')
    expect(duration(4999)).toBe('1시간 23분')
  })

  it('R009 이전 기록과의 차이를 방향과 함께 말한다', () => {
    expect(deltaText(-5)).toContain('▼ 5점 낮아요')
    expect(deltaText(3)).toContain('▲ 3점 높아요')
    expect(deltaText(0)).toContain('같아요')
    expect(deltaText(null)).toContain('비교할 수 없어요')
  })
})

describe('R001 R002 안정·불안 신호 시점', () => {
  it('R001 R002 초를 시간으로 보여 준다', () => {
    expect(timingTexts({ calmAfterSec: 125, anxietyOnsetSec: 0 }, 'MILD')).toEqual({ calm: '2분 5초', onset: '0초' })
  })

  it('R001 R002 null이면 그 상태가 없었다고 알린다', () => {
    const t = timingTexts({ calmAfterSec: null, anxietyOnsetSec: null }, 'STABLE')
    expect(t.calm).toContain('없었어요')
    expect(t.onset).toContain('없었어요')
  })

  it('R001 R002 판단 불가면 없었다고 단정하지 않는다', () => {
    expect(timingTexts({ calmAfterSec: null, anxietyOnsetSec: null }, 'UNKNOWN')).toEqual({ calm: '판단 불가', onset: '판단 불가' })
  })
})

describe('화면에 보인 시간', () => {
  it('절반보다 적게 보였으면 알리고, 예전 기록이면 보여 주지 않는다', () => {
    expect(visibleText({ visibleSec: 300, durationSec: 1800 })).toEqual({ text: '30분 중 5분 (17%)', low: true })
    expect(visibleText({ visibleSec: 900, durationSec: 1800 })?.low).toBe(false)
    expect(visibleText({ visibleSec: 0, durationSec: 60 })?.low).toBe(true)
    expect(visibleText({ visibleSec: null, durationSec: 1800 })).toBeNull()
  })
})
