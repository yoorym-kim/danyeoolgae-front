import type { components } from './openapi'

type Schemas = components['schemas']

export type SessionItem = Schemas['Item']
export type SessionPage = Schemas['PageDto']

export type Report = Schemas['SessionReport']
export type Grade = Report['grade']
export type Metric = Schemas['MetricBar']
export type MetricName = Metric['name']
export type ZoneStay = Schemas['ZoneStay']
export type Comparison = Schemas['Comparison']
export type Recommendation = Schemas['Recommendation']

/** 쉬운 문장으로 옮긴 설명 */
export type Narrative = Schemas['SessionNarrative']

export type Summary = Schemas['SessionSummary']
/** 화면에서 시간으로 보여 주는 두 값 */
export type SummaryTimings = Pick<Schemas['SummaryMetrics'], 'calmAfterSec' | 'anxietyOnsetSec'>

export type Progress = Schemas['Progress']
export type ProgressPoint = Schemas['ProgressPoint']
export type Places = Schemas['Places']
/** 한 구역에 머문 시간과 기간별 비율 */
export type Place = Schemas['Place']
/** 영상을 다시 본 횟수 */
export type Views = Schemas['Views']
/** 추세 조회의 unit 쿼리 값 */
export type ProgressUnit = 'WEEK' | 'DAY'

export type SessionEvidence = Schemas['SessionEvidence']
export type SessionScenes = Schemas['SessionScenes']
export type SessionScene = Schemas['SessionScene']
export type EvidenceMoment = Schemas['EvidenceMoment']
export type EvidenceReason = EvidenceMoment['reasons'][number]
export type TimelineSpan = Schemas['TimelineSpan']
/** 보이다가 안 보인 구간. 마지막으로 보인 곳에 있었다고 추정한다 */
export type UnseenSpan = Schemas['UnseenSpan']
export type PreviousSession = NonNullable<Comparison['previous']>
