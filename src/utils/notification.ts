import type { MetricName } from '../types/report'
import type { Notification, NotificationFilter } from '../types/notification'
import { fromKst } from './kst'
import { duration, METRIC_LABEL } from './report'

export const DISCLAIMER = '기록과 참고 자료이며 전문가 상담을 권고합니다'

interface Kind {
  symbol: string
  label: string
  message: string
  disclaimer: boolean
}

// 색 없이도 구분되게 기호와 글자를 쓴다. 이탈 알림은 평가하지 않고 차이가 있었다는 사실만 알린다.
export const KINDS: Record<'ANALYSIS_DONE' | 'ANALYSIS_FAILED' | 'BASELINE_DEVIATION' | 'DAILY_DIGEST', Kind> = {
  ANALYSIS_DONE: { symbol: '✓', label: '분석 완료', message: '분석을 마쳤어요. 눌러서 리포트를 확인해 보세요.', disclaimer: false },
  ANALYSIS_FAILED: { symbol: '✕', label: '분석 실패', message: '영상 분석을 마치지 못했어요. 눌러서 다시 분석할 수 있어요.', disclaimer: false },
  BASELINE_DEVIATION: {
    symbol: '◆',
    label: '평소와 다른 기록',
    message: '평소 기록과 차이가 있었어요. 리포트에서 확인해 보세요.',
    disclaimer: true,
  },
  DAILY_DIGEST: { symbol: '☾', label: '하루 요약', message: '그날 분석한 외출을 확인해 보세요.', disclaimer: false },
}

const OTHER: Kind = { symbol: '•', label: '알림', message: '기록을 확인해 주세요.', disclaimer: false }

export const kindOf = (type: string): Kind =>
  Object.hasOwn(KINDS, type) ? KINDS[type as keyof typeof KINDS] : OTHER

const dayTime = (value: string) =>
  new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Seoul' }).format(fromKst(value))

/** 어느 외출의 알림인지. "12월 24일 오후 2:30 외출 · 25분" */
export const outingText = ({ startedAt, durationSec }: Pick<Notification, 'startedAt' | 'durationSec'>) =>
  startedAt ? `${dayTime(startedAt)} 외출${durationSec ? ` · ${duration(durationSec)}` : ''}` : ''

/** 하루가 지나지 않은 알림은 얼마나 지났는지, 그 앞은 날짜로 적는다. */
export function agoText(createdAt: string, now = Date.now()) {
  const minutes = Math.floor((now - fromKst(createdAt)) / 60_000)
  if (minutes < 1) return '방금'
  if (minutes < 60) return `${minutes}분 전`
  return minutes < 24 * 60 ? `${Math.floor(minutes / 60)}시간 전` : dayTime(createdAt)
}

/** 받침이 있으면 '이', 없으면 '가' */
const subject = (word: string) => `${word}${(word.charCodeAt(word.length - 1) - 0xac00) % 28 ? '이' : '가'}`

/** 이탈은 어떤 지표가 달랐는지, 하루 요약은 날짜와 외출 수를 넣어 적는다. */
export function messageOf({ type, date, sessions, metric, pets }: Pick<Notification, 'type' | 'date' | 'sessions' | 'metric' | 'pets'>) {
  if (type === 'BASELINE_DEVIATION' && metric && Object.hasOwn(METRIC_LABEL, metric)) {
    return `${subject(METRIC_LABEL[metric as MetricName])} 평소와 달랐어요. 리포트에서 확인해 보세요.`
  }
  if (type === 'ANALYSIS_DONE' && pets.length > 1 && pets.every((p) => !p.grade)) {
    return '분석을 마쳤어요. 화면에서 누가 누구인지 정하면 아이마다 리포트를 볼 수 있어요.'
  }
  if (type !== 'DAILY_DIGEST' || !date || !sessions) return kindOf(type).message
  const [, month, day] = date.split('-').map(Number)
  return `${month}월 ${day}일에 외출 ${sessions}번을 분석했어요.`
}

/** 조용한 시간으로 고를 수 있는 30분 간격의 시각 */
export const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

/** "22:00" → "오후 10:00" */
export function timeLabel(time: string) {
  const [hour, minute] = time.split(':')
  return `${Number(hour) < 12 ? '오전' : '오후'} ${Number(hour) % 12 || 12}:${minute}`
}

export function notificationQuery({ type, status, page, size }: NotificationFilter) {
  const query = new URLSearchParams()
  if (type) query.set('type', type)
  if (status) query.set('status', status)
  query.set('page', String(page))
  query.set('size', String(size))
  return query.toString()
}
