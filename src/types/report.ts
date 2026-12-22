// 리포트·진척 응답은 아직 OpenAPI에 필드가 없어 임시로 여기에 모은다.
// 백엔드에 DTO가 생기면 `npm run gen:api` 후 생성 타입으로 바꾼다.
import type { components } from './openapi'

export type SessionItem = components['schemas']['Item']
export type SessionPage = components['schemas']['PageDto']

export type Grade = 'STABLE' | 'MILD' | 'ANXIOUS' | 'UNKNOWN'
export type MetricName = 'calmDelay' | 'onsetEarliness' | 'doorZoneRatio' | 'pacingScore'

export interface Metric {
  name: MetricName
  /** 0~1. 클수록 불안 쪽 */
  value: number
  baseline: number | null
}

export interface ZoneStay {
  zone: string
  seconds: number
}

export interface Comparison {
  previousSessionId: number | null
  anxietyIndexDelta: number | null
  changes: { zone: string; note: string }[]
}

export interface Recommendation {
  type: 'EXTEND' | 'KEEP' | 'STEP_BACK' | 'NONE'
  text: string
  plannedMinutes?: number
}

export interface Report {
  sessionId: number
  grade: Grade
  /** 0~100. 그 아이의 평소 대비 상대 지표 */
  anxietyIndex: number | null
  learning: boolean
  charts: { metrics: Metric[]; zoneStay: ZoneStay[] }
  comparison: Comparison
  recommendations: Recommendation[]
  disclaimer: string
}

export type ProgressUnit = 'WEEK' | 'DAY'

export interface ProgressPoint {
  /** unit=WEEK일 때 그 주 월요일 */
  weekStart?: string
  /** unit=DAY일 때 */
  date?: string
  sessions: number
  avgAnxietyOnsetSec: number | null
  avgAnxietyIndex: number
  /** 0~1 */
  stableRatio: number
}

export interface SummaryMetrics {
  /** 눕기·앉기가 5분 이상 이어지기 시작한 시각(영상 시작 기준 초). 없으면 null */
  calmAfterSec: number | null
  anxietyOnsetSec: number | null
}

/** GET /sessions/{id}/summary 중 화면에서 쓰는 부분 */
export interface Summary {
  sessionId: number
  grade: Grade
  metrics: SummaryMetrics
}
