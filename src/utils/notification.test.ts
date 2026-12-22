import { describe, expect, it } from 'vitest'
import { DISCLAIMER, kindOf, KINDS, notificationQuery } from './notification'

describe('N008 알림 목록', () => {
  it('N008 분석 완료·실패·이탈은 기호와 글자가 모두 다르다', () => {
    const all = Object.values(KINDS)
    expect(all).toHaveLength(3)
    expect(new Set(all.map((k) => k.symbol)).size).toBe(3)
    expect(new Set(all.map((k) => k.label)).size).toBe(3)
  })

  it('N008 모르는 종류도 깨지지 않고 보여 준다', () => {
    expect(kindOf('NEW_TYPE').label).toBe('알림')
    expect(kindOf('toString').label).toBe('알림')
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
      expect(`${kind.label} ${kind.message}`).not.toMatch(/진단|치료|증상|분리불안|이상|위험|약/)
    }
  })

  it('C002 면책 문구는 정해진 문장이고 이탈 알림에 붙는다', () => {
    expect(DISCLAIMER).toBe('기록과 참고 자료이며 전문가 상담을 권고합니다')
    expect(kindOf('BASELINE_DEVIATION').disclaimer).toBe(true)
    expect(kindOf('ANALYSIS_DONE').disclaimer).toBe(false)
  })
})
