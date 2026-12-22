import type { NotificationFilter } from '../types/notification'

export const DISCLAIMER = '기록과 참고 자료이며 전문가 상담을 권고합니다'

interface Kind {
  symbol: string
  label: string
  message: string
  disclaimer: boolean
}

// 색 없이도 구분되게 기호와 글자를 쓴다. 이탈 알림은 평가하지 않고 차이가 있었다는 사실만 알린다.
export const KINDS: Record<'ANALYSIS_DONE' | 'ANALYSIS_FAILED' | 'BASELINE_DEVIATION', Kind> = {
  ANALYSIS_DONE: { symbol: '✓', label: '분석 완료', message: '리포트를 볼 수 있어요.', disclaimer: false },
  ANALYSIS_FAILED: { symbol: '✕', label: '분석 실패', message: '영상 분석을 마치지 못했어요.', disclaimer: false },
  BASELINE_DEVIATION: {
    symbol: '◆',
    label: '평소와 다른 기록',
    message: '평소 기록과 차이가 있었어요. 리포트에서 확인해 보세요.',
    disclaimer: true,
  },
}

const OTHER: Kind = { symbol: '•', label: '알림', message: '기록을 확인해 주세요.', disclaimer: false }

export const kindOf = (type: string): Kind =>
  Object.hasOwn(KINDS, type) ? KINDS[type as keyof typeof KINDS] : OTHER

export function notificationQuery({ type, status, page, size }: NotificationFilter) {
  const query = new URLSearchParams()
  if (type) query.set('type', type)
  if (status) query.set('status', status)
  query.set('page', String(page))
  query.set('size', String(size))
  return query.toString()
}
