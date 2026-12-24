import type { EvidenceReason, Grade, Metric, MetricName, SummaryTimings } from '../types/report'
import type { SessionStatus } from '../types/upload'
import { fromKst } from './kst'

// 색만으로 구분하지 않도록 기호와 글자를 함께 쓴다.
export const GRADES: Record<Grade, { symbol: string; label: string; className: string }> = {
  STABLE: { symbol: '●', label: '안정', className: 'bg-calm text-calm-ink' },
  MILD: { symbol: '▲', label: '경미', className: 'bg-mild text-mild-ink' },
  ANXIOUS: { symbol: '■', label: '불안', className: 'bg-anxious text-anxious-ink' },
  UNKNOWN: { symbol: '?', label: '판단 불가', className: 'bg-lilac text-ink' },
}

/** 등급이 없거나 모르는 값이면 null */
export const gradeOf = (grade: string | null | undefined) =>
  grade && Object.hasOwn(GRADES, grade) ? GRADES[grade as Grade] : null

export const WAITING_NOTE = '차례가 되면 분석을 시작해요. 창을 닫아도 되고, 끝나면 앱 알림으로 알려 드려요.'

export const STATUS_LABEL: Record<SessionStatus, string> = {
  PLANNED: '업로드 전',
  ACTIVE: '기록 중',
  ENDED: '분석 대기',
  ANALYZING: '분석 중',
  ANALYZED: '분석 완료',
  FAILED: '분석 실패',
}

/** 서버에서 일이 이어지고 있어 곧 바뀔 상태 */
export const inProgress = (status: SessionStatus | undefined) => status === 'ENDED' || status === 'ANALYZING'

export const METRIC_LABEL: Record<MetricName, string> = {
  calmDelay: '진정하기까지 걸린 정도',
  onsetEarliness: '불안 신호가 일찍 시작한 정도',
  doorZoneRatio: '문 구역에 머문 비율',
  pacingScore: '서성인 정도',
  restRatio: '편히 누워 쉰 비율',
  hiddenRatio: '숨는 곳에 있던 비율',
  activity: '움직인 정도',
  groomingRatio: '그루밍한 비율',
}

/** 그래프의 꼭짓점에 적는 짧은 이름 */
export const METRIC_SHORT: Record<MetricName, string> = {
  calmDelay: '진정하기까지',
  onsetEarliness: '이른 신호',
  doorZoneRatio: '문 앞 비율',
  pacingScore: '서성임',
  restRatio: '쉼',
  hiddenRatio: '숨음',
  activity: '움직임',
  groomingRatio: '그루밍',
}

export const percent = (ratio: number) => `${Math.round(Math.min(Math.max(ratio, 0), 1) * 100)}%`

/** 5%p까지는 평소와 비슷하다고 본다. */
const SIMILAR_POINTS = 5

/** 고양이의 지표인지. 강아지와 달리 점수가 클수록 불안 쪽이라는 뜻이 아니다. */
export const isHabit = (metrics: Pick<Metric, 'name'>[]) => metrics.some((m) => m.name === 'restRatio')

/** 평소 값과 이번 값의 차이를 말로 옮긴다. worse는 불안 쪽으로 달라졌는지. 강아지의 지표는 클수록 불안 쪽이다. */
export function metricChange({ name, value, baseline }: Pick<Metric, 'name' | 'value' | 'baseline'>) {
  if (baseline === null) return null
  const points = Math.round(value * 100) - Math.round(baseline * 100)
  if (Math.abs(points) <= SIMILAR_POINTS) return { worse: null, symbol: '=', text: '평소와 비슷해요' } as const
  // 쉼은 줄었을 때, 활동량과 그루밍은 어느 쪽이든 평소와 다르면 불안 쪽으로 본다
  const worse = name === 'restRatio' ? points < 0 : name === 'activity' || name === 'groomingRatio' || points > 0
  return points > 0
    ? ({ worse, symbol: '▲', text: `평소보다 ${points}%p 높아요` } as const)
    : ({ worse, symbol: '▼', text: `평소보다 ${-points}%p 낮아요` } as const)
}

export const REASON_LABEL: Record<EvidenceReason, string> = {
  ONSET: '불안 신호가 처음 보인 장면',
  DOOR: '문 앞에 가장 오래 머문 장면',
  PACING: '가장 오래 서성인 장면',
  ABNORMAL: '평소와 다른 행동이 보인 장면',
  CALM: '진정하기 시작한 장면',
  REST: '가장 오래 편안히 있던 장면',
  ACTIVE: '가장 오래 움직인 장면',
}

/** 영상 속 시각. 75 → "1:15", 3700 → "1:01:40" */
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  const two = (n: number) => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  return h ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`
}

/** 한 시간이 넘으면 초는 적지 않는다. */
export function duration(seconds: number) {
  const total = Math.round(seconds)
  if (total >= 3600) {
    const minutes = Math.floor((total % 3600) / 60)
    return `${Math.floor(total / 3600)}시간${minutes ? ` ${minutes}분` : ''}`
  }
  const m = Math.floor(total / 60)
  const s = total % 60
  return m ? `${m}분${s ? ` ${s}초` : ''}` : `${s}초`
}

/** 영상 시작부터 걸린 시간. 판단 불가인 기록은 null이어도 "없었다"고 할 수 없다. */
export function timingTexts({ calmAfterSec, anxietyOnsetSec }: SummaryTimings, grade: Grade, short = false) {
  const text = (sec: number | null, missing: string) =>
    sec !== null ? duration(sec) : grade === 'UNKNOWN' ? '판단 불가' : missing
  return {
    calm: text(calmAfterSec, short ? '안정 구간 없음' : '눕거나 앉아 5분 이상 이어진 때가 없었어요'),
    onset: text(anxietyOnsetSec, short ? '신호 없음' : '불안 신호가 없었어요'),
  }
}

/** 이보다 적게 보였으면 결과가 실제와 다를 수 있다고 알린다(제안값). */
const ENOUGH_VISIBLE = 0.5

/** 아이가 화면에 보인 시간. 예전 기록이라 모르면 null. */
export function visibleText({ visibleSec, durationSec }: { visibleSec: number | null; durationSec: number }) {
  if (visibleSec === null || visibleSec === undefined || !durationSec) return null
  const ratio = visibleSec / durationSec
  return { text: `${duration(durationSec)} 중 ${duration(visibleSec)} (${percent(ratio)})`, low: ratio < ENOUGH_VISIBLE }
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
