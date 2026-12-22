import { describe, expect, it } from 'vitest'
import { linkStatus, rangeError, shareErrorText, utcDateTime, weekKeys } from './share'

const now = Date.parse('2026-12-22T03:00:00Z')

describe('E001 기간 리포트', () => {
  it('E001 기간은 시작과 끝이 있고 최대 12주(84일 차이)다', () => {
    expect(rangeError('2026-09-29', '2026-12-22')).toBe('')
    expect(rangeError('2026-09-28', '2026-12-22')).toContain('12주')
    expect(rangeError('2026-12-22', '2026-12-21')).not.toBe('')
    expect(rangeError('', '2026-12-21')).not.toBe('')
  })

  it('E001 기간에 걸친 모든 주의 월요일을 만든다', () => {
    expect(weekKeys('2026-12-02', '2026-12-21')).toEqual(['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21'])
    expect(weekKeys('2026-12-27', '2026-12-27')).toEqual(['2026-12-21'])
  })
})

describe('E002 E003 공유 링크', () => {
  it('E003 링크 시각은 UTC 값이라 한국 시각으로 바꿔 보여 준다', () => {
    expect(utcDateTime('2026-12-21T16:30:00')).toContain('12. 22.')
    expect(utcDateTime('2026-12-21T16:30:00')).toContain('1:30')
    expect(utcDateTime('2026-12-22T03:00:00.123456')).toContain('12:00')
    expect(utcDateTime(null)).toBe('')
  })

  it('E003 폐기·만료·사용 중을 구분한다', () => {
    const expiresAt = '2026-12-22T03:00:01'
    expect(linkStatus({ expiresAt, revokedAt: null }, now)).toBe('ACTIVE')
    expect(linkStatus({ expiresAt: '2026-12-22T03:00:00', revokedAt: null }, now)).toBe('EXPIRED')
    expect(linkStatus({ expiresAt, revokedAt: '2026-12-22T02:00:00' }, now)).toBe('REVOKED')
  })

  it('E002 만료·폐기·없는 링크를 다르게 안내한다', () => {
    const texts = ['LINK_EXPIRED', 'LINK_REVOKED', 'LINK_NOT_FOUND', 'UNKNOWN'].map(shareErrorText)
    expect(new Set(texts).size).toBe(4)
    expect(texts[0]).toContain('만료')
    expect(texts[1]).toContain('폐기')
  })
})
