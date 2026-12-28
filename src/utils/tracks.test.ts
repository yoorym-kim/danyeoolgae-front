import { describe, expect, it } from 'vitest'
import { COAT_SIZE, coatGap, coatOf } from './coat'
import { fillRest, initialChoices, reportPet, sessionPath, splitTracks, toAssignments } from './tracks'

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

describe('P004 나머지 개체 자동 지정', () => {
  const plain = (r: number, g: number, b: number) => coatOf(Array.from({ length: COAT_SIZE ** 2 }, () => [r, g, b, 255]).flat())
  const [white, brown, cream] = [plain(235, 230, 220), plain(110, 70, 45), plain(228, 222, 210)]
  const seen = (trackId: number, startSec: number, endSec: number) => ({ trackId, type: 'STATE', startSec, endSec })
  const apart = [1, 2, 3, 4].map((id) => seen(id, id * 100, id * 100 + 10))

  it('비슷한 색일수록 차이가 작다', () => {
    expect(coatGap(white, white)).toBeCloseTo(0)
    expect(coatGap(white, cream)).toBeLessThan(coatGap(white, brown))
  })
  it('아이마다 한 장씩 고르면 털색으로 나머지를 나눈다', () => {
    const tracks = [track(1), track(2), track(3), track(4)]
    expect(fillRest(tracks, { 1: 7, 2: 8 }, [7, 8], { 1: white, 2: brown, 3: cream, 4: brown }, apart)).toEqual({ 3: 7, 4: 8 })
  })
  it('아직 고르지 않은 아이가 있으면 나누지 않고, 보호자가 뺀 개체는 다시 넣지 않는다', () => {
    const coats = { 1: white, 2: brown, 3: cream }
    expect(fillRest([track(1), track(3)], { 1: 7 }, [7, 8], coats, apart)).toEqual({})
    expect(fillRest([track(1), track(2), track(3)], { 1: 7, 2: 8, 3: null }, [7, 8], coats, apart)).toEqual({})
  })
  it('털색이 같아 모르면 넣지 않되, 함께 보였으면 다른 아이로 본다', () => {
    const coats = { 1: white, 2: white, 3: white }
    const tracks = [track(1), track(2), track(3)]
    expect(fillRest(tracks, { 1: 7, 2: 8 }, [7, 8], coats, apart)).toEqual({})
    expect(fillRest(tracks, { 1: 7, 2: 8 }, [7, 8], coats, [seen(1, 0, 10), seen(2, 50, 60), seen(3, 0, 10)])).toEqual({ 3: 8 })
  })
  it('털색은 이 아이인데 이 아이와 함께 보였으면 넣지 않는다', () => {
    expect(fillRest([track(1), track(2), track(3)], { 1: 7, 2: 8 }, [7, 8], { 1: white, 2: brown, 3: cream }, [seen(1, 0, 10), seen(3, 0, 10)])).toEqual({})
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
