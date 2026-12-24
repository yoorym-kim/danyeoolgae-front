import { describe, expect, it } from 'vitest'
import { DISCLAIMER, HALF_HOURS, kindOf, KINDS, messageOf, notificationQuery, timeLabel } from './notification'

describe('N008 알림 목록', () => {
  it('N008 분석 완료·실패·이탈·하루 요약은 기호와 글자가 모두 다르다', () => {
    const all = Object.values(KINDS)
    expect(all).toHaveLength(4)
    expect(new Set(all.map((k) => k.symbol)).size).toBe(4)
    expect(new Set(all.map((k) => k.label)).size).toBe(4)
  })

  it('N008 모르는 종류도 깨지지 않고 보여 준다', () => {
    expect(kindOf('NEW_TYPE').label).toBe('알림')
    expect(kindOf('toString').label).toBe('알림')
  })

  it('N003 하루 요약은 날짜와 외출 수를 적는다', () => {
    expect(messageOf({ type: 'DAILY_DIGEST', date: '2026-12-04', sessions: 2 })).toBe('12월 4일에 외출 2번을 분석했어요.')
    expect(messageOf({ type: 'DAILY_DIGEST', date: null, sessions: null })).toBe(KINDS.DAILY_DIGEST.message)
    expect(messageOf({ type: 'ANALYSIS_DONE', date: null, sessions: null })).toBe(KINDS.ANALYSIS_DONE.message)
  })

  it('N005 조용한 시간은 30분 간격으로 고르고 오전·오후로 읽는다', () => {
    expect(HALF_HOURS).toHaveLength(48)
    expect(HALF_HOURS.at(-1)).toBe('23:30')
    expect([timeLabel('00:00'), timeLabel('12:30'), timeLabel('22:00')]).toEqual(['오전 12:00', '오후 12:30', '오후 10:00'])
  })

  it('N008 고른 필터만 조회 조건에 넣는다', () => {
    expect(notificationQuery({ page: 0, size: 20 })).toBe('page=0&size=20')
    expect(notificationQuery({ type: '', status: 'UNREAD', page: 1, size: 1 })).toBe('status=UNREAD&page=1&size=1')
    expect(notificationQuery({ type: 'BASELINE_DEVIATION', page: 0, size: 20 })).toContain('type=BASELINE_DEVIATION')
  })
})

describe('N001 C002 이탈 알림 문구', () => {
  it('N001 진단처럼 들리는 말을 쓰지 않는다', () => {
    for (const kind of Object.values(KINDS)) {
      expect(`${kind.label} ${kind.message}`).not.toMatch(/진단|치료|증상|분리불안|이상|위험|(?<!요)약/)
    }
  })

  it('C002 면책 문구는 정해진 문장이고 이탈 알림에 붙는다', () => {
    expect(DISCLAIMER).toBe('기록과 참고 자료이며 전문가 상담을 권고합니다')
    expect(kindOf('BASELINE_DEVIATION').disclaimer).toBe(true)
    expect(kindOf('ANALYSIS_DONE').disclaimer).toBe(false)
  })
})
