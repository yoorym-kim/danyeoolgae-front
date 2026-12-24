import { describe, expect, it, vi } from 'vitest'
import { byNewest, canLeave, latestGrade, latestSession, MENU_GROUPS, MORE_GROUPS, NAV, navCurrent, setLeaveGuard, uploadInProgress, uploadStatus } from './layout'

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
    for (const path of ['/pets', '/zones', '/reports', '/reports/1', '/account']) expect(navCurrent(tab('더보기'), path)).toBe('true')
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

describe('S003 업로드 상태 표시', () => {
  it('진행 중인 단계를 글자로, 올리는 중에는 진행률과 함께 알린다', () => {
    expect(uploadStatus('preparing', 0, 100)).toBe('준비 중')
    expect(uploadStatus('uploading', 409, 1000)).toBe('올리는 중 40%')
    expect(uploadStatus('completing', 100, 100)).toBe('마무리 중')
    expect(uploadStatus('cancelling', 50, 100)).toBe('취소 중')
    expect(uploadStatus('failed', 50, 100)).toBe('올리기 실패')
  })
  it('올리는 것이 없거나 끝났으면 표시하지도 경고하지도 않는다', () => {
    for (const phase of ['idle', 'done'] as const) {
      expect(uploadStatus(phase, 0, 0)).toBe('')
      expect(uploadInProgress(phase)).toBe(false)
    }
    for (const phase of ['preparing', 'uploading', 'completing', 'cancelling', 'failed'] as const) expect(uploadInProgress(phase)).toBe(true)
  })
})

describe('C001 넓은 화면의 왼쪽 메뉴', () => {
  it('더보기 안의 항목을 바로 보여 주고 그 화면에서 현재 위치를 표시한다', () => {
    const MORE = MORE_GROUPS.flat()
    expect(MORE.map((m) => m.label)).toEqual(['반려동물 프로필', '카메라/구역 관리', '전문가 공유', '우리집 초대하기', '내 계정'])
    expect(MENU_GROUPS.map((g) => g.length)).toEqual([4, 4, 1]) // 세 묶음 사이에 구분선을 둔다
    expect(MENU_GROUPS.flat().map((m) => m.to)).not.toContain('/more')
    expect(MORE.map((m) => m.to)).toEqual(tab('더보기').also)
    const reports = MORE.find((m) => m.to === '/reports')!
    expect(navCurrent(reports, '/reports')).toBe('page')
    expect(navCurrent(reports, '/reports/1')).toBe('true')
    expect(navCurrent(reports, '/pets')).toBeUndefined()
  })
})

describe('C001 홈 프로필 카드의 최근 등급', () => {
  const item = (sessionId: number, startedAt: string, petIds: number[], petId: number, grade: 'STABLE' | 'MILD') => ({ sessionId, petIds, startedAt, petGrades: [{ petId, grade }] })
  it('그 아이의 등급이 있는 기록 가운데 외출이 가장 늦은 것', () => {
    const items = [item(1, '2026-12-10T10:00:00', [1], 1, 'MILD'), item(2, '2026-12-12T10:00:00', [1, 2], 1, 'STABLE'), item(3, '2026-12-20T10:00:00', [2], 2, 'MILD')]
    expect(latestGrade(items, 1)).toEqual({ sessionId: 2, several: true, startedAt: '2026-12-12T10:00:00', grade: 'STABLE' })
    expect(latestGrade(items, 3)).toBeUndefined()
    expect(latestGrade(undefined, 1)).toBeUndefined()
  })
})

it('외출 시작 시각이 늦은 순서로 늘어놓고 원래 목록은 그대로 둔다', () => {
  const items = [{ startedAt: '2026-12-01' }, { startedAt: '2026-12-03' }, {}]
  expect(byNewest(items).map((s) => s.startedAt)).toEqual(['2026-12-03', '2026-12-01', undefined])
  expect(items[0].startedAt).toBe('2026-12-01')
})
