import type { ReportClip } from '../types/share'
import type { EvidenceMoment, EvidenceReason, SessionScene } from '../types/report'
import { KINDS } from './timeline'

/** 리포트 화면에 보여 주는 장면의 최대 수. 나머지는 `주요 장면 더보기`에서 본다. */
export const MAIN_SCENES = 3

const PRIORITY: EvidenceReason[] = ['ONSET', 'ABNORMAL', 'CALM', 'PACING', 'DOOR', 'REST', 'ACTIVE']
const rank = (m: EvidenceMoment) => Math.min(...m.reasons.map((r) => PRIORITY.indexOf(r)))

/** 리포트의 숫자와 바로 이어지는 장면부터 골라 시간 순서로 돌려준다. */
export const mainMoments = (moments: EvidenceMoment[]) =>
  [...moments].sort((a, b) => rank(a) - rank(b)).slice(0, MAIN_SCENES).sort((a, b) => a.startSec - b.startSec)

/** 불안지수가 높은 외출부터 골라 날짜 순서로 돌려준다. */
export const mainClips = (clips: ReportClip[]) =>
  [...clips].sort((a, b) => b.scene.anxietyIndex - a.scene.anxietyIndex).slice(0, MAIN_SCENES).sort((a, b) => a.scene.startedAt.localeCompare(b.scene.startedAt))

export function sceneKind({ kind, zone }: Pick<SessionScene, 'kind' | 'zone'>) {
  if (kind === 'ABNORMAL') return '평소와 다른 행동'
  return kind === 'WAIT' && zone?.includes('숨') ? '숨어 있음' : KINDS[kind].label
}
