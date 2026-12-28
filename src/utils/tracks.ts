import { ROUTES } from '../constants'
import type { PetGrade, Track, TrackPet } from '../types/track'

/** trackId → petId. 없는 개체는 고르지 않은 것이라 계산에서 빠진다. */
export type Choices = Record<number, number>
/** 처음 화면에 보여 줄 개체들이 차지해야 하는 시간의 비율. 나머지는 잠깐 보인 조각으로 보고 접어 둔다. */
const SHOWN = 0.9
const FEW = 6
/** 아무리 잘게 끊겨도 처음에는 이만큼만 보여 준다. */
const MANY = 12

export const initialChoices = (tracks: Track[]): Choices =>
  Object.fromEntries(tracks.flatMap((t) => (t.petId === null ? [] : [[t.trackId, t.petId]])))

/** 화면에서 사라졌다 나타날 때마다 번호가 바뀌어 개체가 수십 개일 수 있다. 오래 보인 것과 잠깐 보인 것으로 나눈다. */
export function splitTracks(tracks: Track[]): { main: Track[]; brief: Track[] } {
  const sorted = [...tracks].sort((a, b) => b.visibleSec - a.visibleSec || a.firstSeenSec - b.firstSeenSec)
  if (sorted.length <= FEW) return { main: sorted, brief: [] }
  const total = sorted.reduce((sum, t) => sum + t.visibleSec, 0)
  let seen = 0
  const isMain = sorted.map((t, i) => {
    const before = seen
    seen += t.visibleSec
    return i < FEW || (i < MANY && before < total * SHOWN) || t.petId !== null
  })
  return { main: sorted.filter((_, i) => isMain[i]), brief: sorted.filter((_, i) => !isMain[i]) }
}

export const toAssignments = (tracks: Track[], choices: Choices): TrackPet[] =>
  tracks.map((t) => ({ trackId: t.trackId, petId: choices[t.trackId] ?? null }))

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
