import type { ShareLink } from '../types/share'
import { dateTime } from './report'

export const MAX_RANGE_DAYS = 84
export const MAX_EXPIRE_DAYS = 30

const DAY = 24 * 60 * 60 * 1000
const utcDay = (date: string) => Date.parse(`${date}T00:00:00Z`)

export function rangeError(from: string, to: string) {
  const days = (utcDay(to) - utcDay(from)) / DAY
  if (Number.isNaN(days)) return '시작일과 끝일을 골라 주세요'
  if (days < 0) return '끝일이 시작일보다 빨라요'
  return days > MAX_RANGE_DAYS ? '기간은 최대 12주예요' : ''
}

/** 기간에 걸친 모든 주의 월요일 */
export function weekKeys(from: string, to: string) {
  const monday = new Date(utcDay(from))
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
  const keys: string[] = []
  for (let t = monday.getTime(); t <= utcDay(to); t += 7 * DAY) keys.push(new Date(t).toISOString().slice(0, 10))
  return keys
}

// 공유 링크의 시각은 외출 시각(한국 시각)과 달리 시간대 없는 UTC다.
const asUtc = (value: string) => (/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : `${value}Z`)

/** 한국 시각으로 보여 준다. */
export const utcDateTime = (value: string | null | undefined) => (value ? dateTime(asUtc(value)) : '')

export function linkStatus({ expiresAt, revokedAt }: Pick<ShareLink, 'expiresAt' | 'revokedAt'>, now: number) {
  if (revokedAt) return 'REVOKED'
  return Date.parse(asUtc(expiresAt)) <= now ? 'EXPIRED' : 'ACTIVE'
}

export const LINK_STATUS = {
  ACTIVE: { symbol: '●', label: '사용 중' },
  EXPIRED: { symbol: '○', label: '만료됨' },
  REVOKED: { symbol: '✕', label: '폐기됨' },
} as const

export function shareErrorText(code: string) {
  switch (code) {
    case 'LINK_EXPIRED':
      return '만료된 링크예요. 보낸 분께 새 링크를 요청해 주세요.'
    case 'LINK_REVOKED':
      return '보낸 분이 폐기한 링크예요.'
    case 'LINK_NOT_FOUND':
      return '찾을 수 없는 링크예요. 주소가 모두 복사됐는지 확인해 주세요.'
    case 'REPORT_NOT_READY':
      return '리포트를 다시 만들고 있어요. 잠시 후 다시 열어 주세요.'
    default:
      return '리포트를 불러오지 못했어요. 잠시 후 다시 열어 주세요.'
  }
}
