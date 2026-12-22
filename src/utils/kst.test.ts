import { describe, expect, it } from 'vitest'
import { fromKst, startedAtError, suggestStartedAt, toKst, toKstInput } from './kst'

// 2026-12-22 10:30:15 KST
const at = Date.UTC(2026, 11, 22, 1, 30, 15)

describe('S003 외출 시작 시각(한국 시각)', () => {
  it('S003 시각을 시간대 없는 한국 시각으로 바꾼다', () => {
    expect(toKst(at)).toBe('2026-12-22T10:30:15')
    expect(toKstInput(at)).toBe('2026-12-22T10:30')
  })

  it('S003 UTC 기준으로 전날이어도 한국 날짜를 쓴다', () => {
    expect(toKst(Date.UTC(2026, 11, 31, 16, 0, 0))).toBe('2027-01-01T01:00:00')
  })

  it('S003 서버 값과 입력 값을 한국 시각으로 읽는다', () => {
    expect(fromKst('2026-12-22T10:30:15')).toBe(at)
    expect(fromKst('2026-12-22T10:30')).toBe(at - 15_000)
    expect(fromKst('2026-12-22T10:30:15.123456')).toBe(at + 123)
    expect(fromKst('2026-12-22T01:30:15Z')).toBe(at)
  })

  it('S003 파일 수정 시각에서 영상 길이를 뺀 값을 제안한다', () => {
    expect(suggestStartedAt(at, 1800)).toBe('2026-12-22T10:00')
  })

  it('S003 영상 길이를 모르면 파일 수정 시각을 제안한다', () => {
    for (const unknown of [null, Infinity, NaN, 0]) expect(suggestStartedAt(at, unknown)).toBe('2026-12-22T10:30')
  })

  it('S003 비어 있거나 미래인 시각은 거부한다', () => {
    expect(startedAtError('', at)).not.toBe('')
    expect(startedAtError('2026-12-22T10:31', at)).not.toBe('')
    expect(startedAtError('2026-12-22T10:30', at)).toBe('')
  })
})
