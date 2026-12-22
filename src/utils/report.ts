import type { Grade, MetricName, SummaryMetrics } from '../types/report'
import type { SessionStatus } from '../types/upload'
import { fromKst } from './kst'

// 색만으로 구분하지 않도록 기호와 글자를 함께 쓴다.
export const GRADES: Record<Grade, { symbol: string; label: string; className: string }> = {
  STABLE: { symbol: '●', label: '안정', className: 'border-green-600 bg-green-50' },
  MILD: { symbol: '▲', label: '경미', className: 'border-amber-600 bg-amber-50' },
  ANXIOUS: { symbol: '■', label: '불안', className: 'border-red-600 bg-red-50' },
  UNKNOWN: { symbol: '?', label: '판단 불가', className: 'border-gray-400 bg-gray-50' },
}

/** 등급이 없거나 모르는 값이면 null */
export const gradeOf = (grade: string | null | undefined) =>
  grade && Object.hasOwn(GRADES, grade) ? GRADES[grade as Grade] : null

export const STATUS_LABEL: Record<SessionStatus, string> = {
  PLANNED: '업로드 전',
  ACTIVE: '기록 중',
  ENDED: '분석 대기',
  ANALYZING: '분석 중',
  ANALYZED: '분석 완료',
  FAILED: '분석 실패',
}

export const METRIC_LABEL: Record<MetricName, string> = {
  calmDelay: '진정하기까지 걸린 정도',
  onsetEarliness: '불안 신호가 일찍 시작한 정도',
  doorZoneRatio: '문 구역에 머문 비율',
  pacingScore: '서성인 정도',
}

export const percent = (ratio: number) => `${Math.round(Math.min(Math.max(ratio, 0), 1) * 100)}%`

export function duration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return m ? `${m}분${s ? ` ${s}초` : ''}` : `${s}초`
}

/** 영상 시작부터 걸린 시간. 판단 불가인 기록은 null이어도 "없었다"고 할 수 없다. */
export function timingTexts({ calmAfterSec, anxietyOnsetSec }: SummaryMetrics, grade: Grade) {
  const text = (sec: number | null, missing: string) =>
    sec !== null ? duration(sec) : grade === 'UNKNOWN' ? '판단 불가' : missing
  return {
    calm: text(calmAfterSec, '눕거나 앉아 5분 이상 이어진 때가 없었어요'),
    onset: text(anxietyOnsetSec, '불안 신호가 없었어요'),
  }
}

export function deltaText(delta: number | null) {
  if (delta === null) return '점수를 비교할 수 없어요'
  if (delta === 0) return '불안지수가 이전과 같아요'
  return `불안지수가 이전보다 ${delta < 0 ? '▼' : '▲'} ${Math.abs(delta)}점 ${delta < 0 ? '낮아요' : '높아요'}`
}

export function dateTime(value: string | undefined) {
  if (!value) return ''
  return new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' }).format(fromKst(value))
}
