import { describe, expect, it } from 'vitest'
import { addFound, isDoorZone, zoneHint, toDraft, toInput, toNormalized, zoneNameError } from './zones'

describe('Z002 구역 직접 지정', () => {
  it('Z002 화면 크기가 달라도 같은 위치는 같은 좌표가 된다', () => {
    expect(toNormalized(60, 70, { left: 10, top: 20, width: 200, height: 100 })).toEqual([0.25, 0.5])
    expect(toNormalized(110, 120, { left: 10, top: 20, width: 400, height: 200 })).toEqual([0.25, 0.5])
  })

  it('Z002 좌표는 0~1을 벗어나지 않는다', () => {
    expect(toNormalized(-5, 500, { left: 0, top: 0, width: 100, height: 100 })).toEqual([0, 1])
  })

  it('Z002 이름은 1~10자다', () => {
    expect(zoneNameError('  ')).not.toBe('')
    expect(zoneNameError('가'.repeat(10))).toBe('')
    expect(zoneNameError('가'.repeat(11))).not.toBe('')
  })

  it('Z002 현관·문이 들어간 이름은 문 구역이다', () => {
    expect(isDoorZone('현관 앞')).toBe(true)
    expect(isDoorZone('방문')).toBe(true)
    expect(isDoorZone('소파')).toBe(false)
    expect(['현관 앞', '숨는 곳', '소파'].map(zoneHint)).toEqual(['문 구역으로 계산돼요', '고양이가 숨는 구역으로 계산돼요', undefined])
  })

  it('Z002 저장된 구역을 그대로 다시 보낼 수 있다', () => {
    const polygon = [[0, 0], [1, 0], [1, 1]]
    expect(toInput(toDraft({ zoneId: 1, name: '현관', origin: 'AUTO', polygon }))).toEqual({
      name: '현관',
      origin: 'AUTO',
      polygon,
    })
  })
})

describe('Z001 구역 자동 제안', () => {
  const box = (l: number, t: number, r: number, b: number) => [[l, t], [r, t], [r, b], [l, b]]
  const sofa = { name: '소파', polygon: box(0, 0, 0.4, 0.4) }

  it('Z001 찾은 구역을 자동으로 찾은 것으로 표시해 뒤에 붙인다', () => {
    const drawn = toDraft({ zoneId: 1, name: '현관', polygon: box(0.8, 0.8, 1, 1) })
    const next = addFound([drawn], [sofa])
    expect(next[0]).toBe(drawn)
    expect(next[1]).toMatchObject({ name: '소파', origin: 'AUTO' })
  })

  it('Z001 다시 찾아도 이미 있는 자리는 넣지 않는다', () => {
    const once = addFound([], [sofa])
    expect(addFound(once, [{ name: '소파', polygon: box(0.02, 0, 0.42, 0.4) }])).toHaveLength(1)
  })

  it('Z001 이름이 겹치면 번호를 붙인다', () => {
    const next = addFound(addFound([], [sofa]), [{ name: '소파', polygon: box(0.5, 0.5, 0.9, 0.9) }, { name: '소파 2', polygon: box(0, 0.6, 0.3, 0.9) }])
    expect(next.map((z) => z.name)).toEqual(['소파', '소파 2', '소파 3'])
  })
})
