import { describe, expect, it } from 'vitest'
import { isDoorZone, toDraft, toInput, toNormalized, zoneNameError } from './zones'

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
