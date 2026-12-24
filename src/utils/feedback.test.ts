import { describe, expect, it } from 'vitest'
import { centerSquare } from './photo'
import { clock, inProgress, isHabit, metricChange, REASON_LABEL, timingTexts } from './report'
import { nicknameError } from './validation'

describe('R009 행동 지표의 평소 대비 변화', () => {
  it('5%p까지는 비슷하다고 하고, 넘으면 방향과 크기를 적는다', () => {
    expect(metricChange({ name: 'pacingScore', value: 0.8, baseline: 0.5 })).toMatchObject({ worse: true, text: '평소보다 30%p 높아요' })
    expect(metricChange({ name: 'pacingScore', value: 0.2, baseline: 0.5 })).toMatchObject({ worse: false, text: '평소보다 30%p 낮아요' })
    expect(metricChange({ name: 'pacingScore', value: 0.55, baseline: 0.5 })).toMatchObject({ worse: null })
  })
  it('평소 값이 없으면 비교하지 않는다', () => {
    expect(metricChange({ name: 'pacingScore', value: 0.8, baseline: null })).toBeNull()
  })
  it('R008 고양이는 덜 쉬거나, 더 숨거나, 움직임과 그루밍이 평소와 다르면 불안 쪽이다', () => {
    const worse = (name: Parameters<typeof metricChange>[0]['name'], value: number) => metricChange({ name, value, baseline: 0.5 })?.worse
    expect([worse('restRatio', 0.2), worse('restRatio', 0.8)]).toEqual([true, false])
    expect([worse('hiddenRatio', 0.2), worse('hiddenRatio', 0.8)]).toEqual([false, true])
    expect([worse('activity', 0.2), worse('activity', 0.8), worse('groomingRatio', 0.2), worse('groomingRatio', 0.8)]).toEqual([true, true, true, true])
    expect([isHabit([{ name: 'restRatio' }]), isHabit([{ name: 'calmDelay' }]), isHabit([])]).toEqual([true, false, false])
  })
})

describe('R009 근거 장면', () => {
  it('영상 속 시각을 시:분:초로 적는다', () => {
    expect(clock(0)).toBe('0:00')
    expect(clock(75.9)).toBe('1:15')
    expect(clock(3700)).toBe('1:01:40')
  })
  it('진단처럼 들리는 말을 쓰지 않는다', () => {
    expect(Object.values(REASON_LABEL).join(' ')).not.toMatch(/진단|치료|증상|분리불안|이상|위험/)
  })
  it('이전 기록 표에는 짧은 말을 쓴다', () => {
    expect(timingTexts({ calmAfterSec: null, anxietyOnsetSec: null }, 'ANXIOUS', true)).toEqual({ calm: '안정 구간 없음', onset: '신호 없음' })
  })
})

describe('V004 진행 중 표시', () => {
  it('분석을 기다리거나 분석하는 동안만 진행 중이다', () => {
    expect((['PLANNED', 'ACTIVE', 'ENDED', 'ANALYZING', 'ANALYZED', 'FAILED'] as const).filter(inProgress)).toEqual(['ENDED', 'ANALYZING'])
  })
})

describe('P002 M001 프로필 입력', () => {
  it('사진은 가운데 정사각형만 쓴다', () => {
    expect(centerSquare(400, 300)).toEqual({ x: 50, y: 0, side: 300 })
    expect(centerSquare(300, 401)).toEqual({ x: 0, y: 50, side: 300 })
  })
  it('닉네임은 앞뒤 공백을 빼고 2~12자', () => {
    expect(nicknameError(' 준호 ')).toBe('')
    expect(nicknameError(' 준 ')).not.toBe('')
    expect(nicknameError('가'.repeat(13))).not.toBe('')
  })
})
