import { ROUTES } from '../constants'
import type { PetGrade, Track, TrackPet } from '../types/track'

/** '' 선택 전, 'ignore' 무시, 그 밖에는 petId */
export type Choices = Record<number, string>
export const IGNORE = 'ignore'

export function initialChoices(tracks: Track[]): Choices {
  const assigned = tracks.some((t) => t.petId !== null)
  return Object.fromEntries(tracks.map((t) => [t.trackId, !assigned ? '' : t.petId === null ? IGNORE : String(t.petId)]))
}

export function toAssignments(tracks: Track[], choices: Choices): { assignments: TrackPet[] } | { error: string } {
  if (tracks.some((t) => !choices[t.trackId])) return { error: '모든 개체를 골라 주세요' }
  const assignments = tracks.map((t) => ({ trackId: t.trackId, petId: choices[t.trackId] === IGNORE ? null : Number(choices[t.trackId]) }))
  return assignments.some((a) => a.petId !== null) ? { assignments } : { error: '적어도 한 개체는 아이로 지정해 주세요' }
}

/** 리포트에서 보여 줄 아이. found가 false면 이 외출에서 지표가 없는 아이다. */
export function reportPet(petIds: number[], grades: PetGrade[], requested: string | null) {
  const asked = petIds.find((id) => String(id) === requested)
  const petId = asked ?? grades[0]?.petId ?? petIds[0]
  return { petId, found: grades.some((g) => g.petId === petId) }
}

export const sessionPath = (sessionId: number, petId?: number | null) =>
  `${ROUTES.session.replace(':sessionId', String(sessionId))}${petId == null ? '' : `?petId=${petId}`}`
/** 그 외출의 주요 장면을 모두 모은 화면 */
export const scenesPath = (sessionId: number, petId?: number | null) => sessionPath(sessionId, petId).replace(/(?=\?|$)/, '/scenes')
