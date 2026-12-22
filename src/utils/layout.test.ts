import { describe, expect, it, vi } from 'vitest'
import { canLeave, latestSession, NAV, navCurrent, setLeaveGuard } from './layout'

const tab = (label: string) => NAV.find((t) => t.label === label)!

describe('C001 하단 메뉴의 현재 위치', () => {
  it('메뉴는 5개 이하다', () => {
    expect(NAV.length).toBeLessThanOrEqual(5)
  })
  it('그 화면이면 page, 하위·속한 화면이면 true, 아니면 없음', () => {
    expect(navCurrent(tab('홈'), '/')).toBe('page')
    expect(navCurrent(tab('홈'), '/sessions')).toBeUndefined()
    expect(navCurrent(tab('기록'), '/sessions')).toBe('page')
    expect(navCurrent(tab('기록'), '/sessions/3')).toBe('true')
    expect(navCurrent(tab('더보기'), '/more')).toBe('page')
    for (const path of ['/pets', '/zones', '/reports', '/reports/1']) expect(navCurrent(tab('더보기'), path)).toBe('true')
    expect(navCurrent(tab('더보기'), '/notifications')).toBeUndefined()
  })
})

describe('C001 화면을 벗어나기 전 확인', () => {
  it('등록한 확인이 없으면 벗어날 수 있고, 있으면 그 답을 따르며, 해제하면 다시 벗어날 수 있다', () => {
    expect(canLeave()).toBe(true)
    const guard = vi.fn(() => false)
    const remove = setLeaveGuard(guard)
    expect(canLeave()).toBe(false)
    remove()
    expect(canLeave()).toBe(true)
    expect(guard).toHaveBeenCalledTimes(1)
  })
})

describe('C001 홈의 최근 외출', () => {
  it('외출 시작 시각이 가장 늦은 기록을 고른다', () => {
    const items = [
      { sessionId: 3, startedAt: '2026-12-01T09:00:00' },
      { sessionId: 2, startedAt: '2026-12-20T09:00:00' },
      { sessionId: 1, startedAt: '2026-12-10T09:00:00' },
    ]
    expect(latestSession(items)?.sessionId).toBe(2)
    expect(latestSession([])).toBeUndefined()
    expect(latestSession(undefined)).toBeUndefined()
  })
})
