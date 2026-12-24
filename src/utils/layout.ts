import { ROUTES } from '../constants'
import type { IconName } from '../components/common/Icon'
import type { SessionItem } from '../types/report'
import type { UploadPhase } from '../stores/uploadStore'

interface Tab {
  to: string
  label: string
  icon: IconName
  /** 이 메뉴에 속한 다른 화면 */
  also: string[]
}

/** 좁은 화면에서는 '더보기' 안에, 넓은 화면에서는 왼쪽 메뉴에 바로 보이는 화면. 묶음 사이에 구분선을 둔다. 로그아웃은 마지막 묶음에 붙인다. */
export const MORE_GROUPS: Tab[][] = [
  [
    { to: ROUTES.pets, label: '반려동물 프로필', icon: 'pet', also: [] },
    { to: ROUTES.zones, label: '카메라/구역 관리', icon: 'zone', also: [] },
    { to: ROUTES.reports, label: '전문가 공유', icon: 'share', also: [] },
    { to: ROUTES.family, label: '우리집 초대하기', icon: 'family', also: [] },
  ],
  [{ to: ROUTES.account, label: '내 계정', icon: 'account', also: [] }],
]
const MORE = MORE_GROUPS.flat()

export const NAV: Tab[] = [
  { to: ROUTES.home, label: '홈', icon: 'home', also: [] },
  { to: ROUTES.sessions, label: '기록', icon: 'record', also: [] },
  { to: ROUTES.upload, label: '올리기', icon: 'upload', also: [] },
  { to: ROUTES.progress, label: '추세', icon: 'trend', also: [] },
  { to: ROUTES.more, label: '더보기', icon: 'more', also: MORE.map((m) => m.to) },
]

/** 넓은 화면의 왼쪽 메뉴: 외출 기록 | 우리집 | 계정 */
export const MENU_GROUPS: Tab[][] = [NAV.filter((item) => item.to !== ROUTES.more), ...MORE_GROUPS]

/** aria-current 값 */
export function navCurrent({ to, also }: Pick<Tab, 'to' | 'also'>, pathname: string) {
  if (pathname === to) return 'page' as const
  const inside = [to, ...also].some((base) => base !== ROUTES.home && (pathname === base || pathname.startsWith(`${base}/`)))
  return inside ? ('true' as const) : undefined
}

// 저장하지 않은 변경이 있는 화면이 공통 메뉴로 벗어나기 전에 확인을 받는다.
let leaveGuard: (() => boolean) | null = null

export function setLeaveGuard(guard: () => boolean) {
  leaveGuard = guard
  return () => {
    if (leaveGuard === guard) leaveGuard = null
  }
}

export const canLeave = () => leaveGuard?.() ?? true

/** 외출 시작 시각이 늦은 순서 */
export const byNewest = <T extends { startedAt?: string }>(items: T[]) => [...items].sort((a, b) => (b.startedAt ?? '').localeCompare(a.startedAt ?? ''))

/** 목록은 등록 순서라서 외출 시작 시각으로 다시 고른다. */
export const latestSession = <T extends { startedAt?: string }>(items: T[] | undefined) =>
  items?.reduce<T | undefined>((best, s) => (!best || (s.startedAt ?? '') > (best.startedAt ?? '') ? s : best), undefined)

/** 그 아이의 등급이 나온 기록 가운데 가장 최근 것 */
export function latestGrade(items: Pick<SessionItem, 'sessionId' | 'startedAt' | 'petGrades' | 'petIds'>[] | undefined, petId: number) {
  const session = latestSession(items?.filter((s) => s.petGrades.some((g) => g.petId === petId)))
  return session && { sessionId: session.sessionId, several: session.petIds.length > 1, startedAt: session.startedAt, grade: session.petGrades.find((g) => g.petId === petId)!.grade }
}

/** 끝나지 않은 업로드가 있다. 실패한 것도 다시 시도할 수 있어 포함한다. */
export const uploadInProgress = (phase: UploadPhase) => phase !== 'idle' && phase !== 'done'

/** 하단 '올리기' 메뉴에 덧붙이는 글자 */
export function uploadStatus(phase: UploadPhase, uploadedBytes: number, totalBytes: number) {
  switch (phase) {
    case 'preparing':
      return '준비 중'
    case 'uploading':
      return `올리는 중 ${Math.floor((uploadedBytes / totalBytes) * 100) || 0}%`
    case 'completing':
      return '마무리 중'
    case 'cancelling':
      return '취소 중'
    case 'waiting':
      return '연결 대기 중'
    case 'failed':
      return '올리기 실패'
    default:
      return ''
  }
}
