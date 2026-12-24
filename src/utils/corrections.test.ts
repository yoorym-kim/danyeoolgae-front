import { describe, expect, it } from 'vitest'
import type { Correction } from '../types/correction'
import { mergeCorrections, rangeError, resultText, THANKS } from './corrections'

const c = (startSec: number, endSec: number, actual: Correction['actual'] = 'REST'): Correction => ({ startSec, endSec, actual })

describe('S007 분석한 구간 고치기', () => {
  it('겹치지 않으면 시작 순서로 놓는다', () => {
    expect(mergeCorrections([c(100, 200)], [c(0, 50, 'MOVE')])).toEqual([c(0, 50, 'MOVE'), c(100, 200)])
  })

  it('겹치면 나중에 알려 준 쪽을 쓰고 앞의 것은 남은 부분만 둔다', () => {
    expect(mergeCorrections([c(0, 100)], [c(40, 60, 'PACING')])).toEqual([c(0, 40), c(40, 60, 'PACING'), c(60, 100)])
    expect(mergeCorrections([c(20, 40)], [c(0, 100, 'ABSENT')])).toEqual([c(0, 100, 'ABSENT')])
  })

  it('이어지는 같은 모습은 하나로 합친다', () => {
    expect(mergeCorrections([c(0, 50)], [c(50, 80)])).toEqual([c(0, 80)])
  })

  it('영상 길이를 넘거나 순서가 바뀐 구간은 받지 않는다', () => {
    expect(rangeError(0, 60, 60)).toBe('')
    expect(rangeError(30, 30, 60)).toContain('늦어야')
    expect(rangeError(0, 61, 60)).toContain('길이')
    expect(rangeError(70, 20, 60)).toContain('길이')
  })

  it('점수가 어떻게 바뀌었는지 알린다', () => {
    const score = (anxietyIndex: number | null, grade: 'STABLE' | 'MILD' | 'UNKNOWN') => ({ anxietyIndex, grade })
    expect(resultText({ before: score(41, 'MILD'), after: score(30, 'STABLE') })).toBe('불안지수가 41점에서 30점으로 바뀌었어요. 등급은 경미에서 안정으로 바뀌었어요.')
    expect(resultText({ before: score(20, 'STABLE'), after: score(45, 'MILD') })).toContain('안정에서 경미로')
    expect(resultText({ before: score(41, 'MILD'), after: score(41, 'MILD') })).toContain('그대로')
    expect(resultText({ before: score(41, 'MILD'), after: score(null, 'UNKNOWN') })).toContain('판단 불가')
    expect(resultText({ before: score(null, 'UNKNOWN'), after: score(20, 'STABLE') })).toContain('20점')
  })

  it('AI가 배운다고 말하지 않는다', () => {
    expect(THANKS).not.toMatch(/AI|학습|배우/)
  })
})
