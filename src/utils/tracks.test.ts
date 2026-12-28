import { describe, expect, it } from 'vitest'
import { initialChoices, reportPet, sessionPath, splitTracks, toAssignments } from './tracks'

const track = (trackId: number, petId: number | null = null) => ({ trackId, petId, visibleSec: 10, firstSeenSec: 0, thumbnailUrl: null })

describe('P004 개체 지정', () => {
  it('처음에는 아무것도 고르지 않았고, 다시 지정할 때는 저장된 지정을 보여 준다', () => {
    expect(initialChoices([track(1), track(2)])).toEqual({})
    expect(initialChoices([track(1, 7), track(2)])).toEqual({ 1: 7 })
  })
  it('고르지 않은 개체는 petId null로 보내 계산에서 뺀다', () => {
    expect(toAssignments([track(1), track(2)], { 1: 7 })).toEqual([{ trackId: 1, petId: 7 }, { trackId: 2, petId: null }])
  })
  it('개체가 적으면 모두 보여 주고 오래 보인 순서로 세운다', () => {
    const { main, brief } = splitTracks([{ ...track(1), visibleSec: 5 }, { ...track(2), visibleSec: 50 }])
    expect(main.map((t) => t.trackId)).toEqual([2, 1])
    expect(brief).toEqual([])
  })
  it('개체가 80개면 오래 보인 12개까지만 먼저 보여 주고 이미 지정한 것은 접지 않는다', () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ ...track(i + 1, i === 79 ? 7 : null), visibleSec: i < 8 ? 200 : 3 }))
    const { main, brief } = splitTracks(many)
    expect(main.slice(0, 8).map((t) => t.trackId)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(main.map((t) => t.trackId)).toContain(80)
    expect(main.length).toBeLessThanOrEqual(13)
    expect(main.length + brief.length).toBe(80)
  })
})

describe('S006 R009 세션에서 보여 줄 아이', () => {
  const grades = [{ petId: 2, grade: 'MILD' as const }, { petId: 3, grade: 'STABLE' as const }]
  it('주소의 petId가 이 세션의 아이면 그 아이, 아니면 지표가 있는 첫 아이', () => {
    expect(reportPet([2, 3], grades, '3')).toEqual({ petId: 3, found: true })
    expect(reportPet([2, 3], grades, null)).toEqual({ petId: 2, found: true })
    expect(reportPet([2, 3], grades, '99')).toEqual({ petId: 2, found: true })
  })
  it('지정에서 빠진 아이는 찾지 못한 것으로 알린다', () => {
    expect(reportPet([2, 3, 4], grades, '4')).toEqual({ petId: 4, found: false })
  })
  it('알림에 petId가 있으면 그 아이의 리포트로 간다', () => {
    expect(sessionPath(5, 3)).toBe('/sessions/5?petId=3')
    expect(sessionPath(5, null)).toBe('/sessions/5')
  })
})
