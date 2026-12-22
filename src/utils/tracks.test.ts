import { describe, expect, it } from 'vitest'
import { initialChoices, reportPet, sessionPath, toAssignments } from './tracks'

const track = (trackId: number, petId: number | null = null) => ({ trackId, petId, visibleSec: 10, firstSeenSec: 0, thumbnailUrl: null })

describe('P004 개체 지정', () => {
  it('처음에는 아무것도 고르지 않은 상태다', () => {
    expect(initialChoices([track(1), track(2)])).toEqual({ 1: '', 2: '' })
  })
  it('다시 지정할 때는 저장된 지정을 보여 주고, 빠진 개체는 무시로 둔다', () => {
    expect(initialChoices([track(1, 7), track(2)])).toEqual({ 1: '7', 2: 'ignore' })
  })
  it('모두 골라야 저장할 수 있고 무시는 petId null로 보낸다', () => {
    const tracks = [track(1), track(2)]
    expect(toAssignments(tracks, { 1: '7', 2: '' })).toEqual({ error: '모든 개체를 골라 주세요' })
    expect(toAssignments(tracks, { 1: '7', 2: 'ignore' })).toEqual({ assignments: [{ trackId: 1, petId: 7 }, { trackId: 2, petId: null }] })
  })
  it('적어도 한 개체는 아이로 지정해야 한다', () => {
    expect(toAssignments([track(1)], { 1: 'ignore' })).toEqual({ error: '적어도 한 개체는 아이로 지정해 주세요' })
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
