import { describe, expect, it } from 'vitest'
import { ANY_LENGTH, LAST, moveEnd, moveStart, rangeText, STOPS, toMinutes } from './outingLength'

const at = (minutes: number) => STOPS.findIndex((m) => m === minutes)

describe('S006 외출 시간으로 거르기', () => {
  it('고른 범위를 말로 적는다', () => {
    expect(rangeText(ANY_LENGTH)).toBe('모든 외출 시간')
    expect(rangeText([at(30), at(90)])).toBe('30분부터 1시간 30분까지')
    expect(rangeText([at(60), LAST])).toBe('1시간부터')
    expect(rangeText([0, at(20)])).toBe('20분까지')
  })
  it('손잡이끼리 넘거나 겹치지 않는다', () => {
    expect(moveStart([0, 3], 9)).toEqual([2, 3])
    expect(moveEnd([5, 9], 1)).toEqual([5, 6])
  })
  it('끝까지 연 쪽은 보내지 않는다', () => {
    expect(toMinutes(ANY_LENGTH)).toEqual({ minMinutes: undefined, maxMinutes: undefined })
    expect(toMinutes([at(10), at(120)])).toEqual({ minMinutes: 10, maxMinutes: 120 })
  })
})
