import { ROUTES } from '../constants'
import type { PetGrade, Track, TrackEvent, TrackPet } from '../types/track'
import { coatGap, type Coat } from './coat'

/** trackId → petId. 없는 개체는 고르지 않은 것, null은 보호자가 뺀 것이다. 둘 다 계산에서 빠진다. */
export type Choices = Record<number, number | null>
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

/** 두 아이의 털색 차이가 이보다 작으면 누구인지 정하지 않는다. 같은 개를 여러 번 찍은 공개 사진 162장으로 정한 제안값이다. */
const SURE = 0.14
/** 보인 시간의 절반 넘게 함께 보였으면 다른 아이로 본다. */
const TOGETHER = 0.5

function together(a: TrackEvent[], b: TrackEvent[]): number {
  let sec = 0
  for (const x of a) for (const y of b) sec += Math.max(0, Math.min(x.endSec, y.endSec) - Math.max(x.startSec, y.startSec))
  return sec
}

/** 아이마다 한 장 이상 고르면, 나머지를 털색과 함께 보인 시간으로 나눈다. 확실하지 않은 개체는 넣지 않는다. */
export function fillRest(tracks: Track[], picked: Choices, petIds: number[], coats: Record<number, Coat>, events: TrackEvent[]): Record<number, number> {
  const examples = petIds.map((petId) => tracks.filter((t) => picked[t.trackId] === petId))
  if (petIds.length < 2 || examples.some((e) => !e.length)) return {}
  const seen = new Map<number, TrackEvent[]>()
  for (const e of events) if (e.type === 'STATE') seen.set(e.trackId, [...(seen.get(e.trackId) ?? []), e])
  const owned = examples.map((e) => e.map((t) => t.trackId))
  const filled: Record<number, number> = {}
  for (const t of [...tracks].sort((a, b) => b.visibleSec - a.visibleSec)) {
    if (picked[t.trackId] !== undefined) continue
    const mine = seen.get(t.trackId) ?? []
    const possible = petIds.map((_, i) => owned[i].every((id) => together(mine, seen.get(id) ?? []) <= t.visibleSec * TOGETHER))
    const coat = coats[t.trackId]
    const gaps = examples.map((e) => Math.min(...e.map((x) => (coat && coats[x.trackId] ? coatGap(coat, coats[x.trackId]) : Infinity))))
    const order = petIds.map((_, i) => i).sort((a, b) => gaps[a] - gaps[b])
    const [best, next] = order
    const sure = Number.isFinite(gaps[next]) && gaps[next] - gaps[best] > SURE * (gaps[next] + gaps[best])
    const left = order.filter((i) => possible[i])
    const who = sure ? (possible[best] ? best : undefined) : left.length === 1 ? left[0] : undefined
    if (who === undefined) continue
    filled[t.trackId] = petIds[who]
    owned[who].push(t.trackId)
  }
  return filled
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
