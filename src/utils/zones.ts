import type { Point, Zone, ZoneDraft, ZoneInput } from '../types/zone'

export const MIN_POINTS = 3
export const MAX_POINTS = 8
export const MAX_NAME = 10

const unit = (v: number) => Math.round(Math.min(Math.max(v, 0), 1) * 10000) / 10000

/** 화면 좌표를 배경 그림 기준 0~1 좌표로 바꾼다. 화면 크기와 무관하다. */
export function toNormalized(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): Point {
  return [unit((clientX - rect.left) / rect.width), unit((clientY - rect.top) / rect.height)]
}

export function zoneNameError(name: string) {
  const length = name.trim().length
  return length >= 1 && length <= MAX_NAME ? '' : `이름을 1~${MAX_NAME}자로 입력해 주세요`
}

/** 서버는 이름에 "현관"이나 "문"이 있으면 문 구역으로 계산한다. */
export const isDoorZone = (name: string) => name.includes('현관') || name.includes('문')

/** 이름 때문에 따로 계산하는 구역이면 알리는 말. 숨는 곳은 고양이 기록에서만 쓴다(서버의 isHidingZone). */
export const zoneHint = (name: string) => (isDoorZone(name) ? '문 구역으로 계산돼요' : name.includes('숨') ? '고양이가 숨는 구역으로 계산돼요' : undefined)

export const toSvg = (points: Point[]) => points.map((p) => p.join(',')).join(' ')

/** 이름표를 붙일 자리 */
export const center = (points: Point[]): Point => [
  points.reduce((sum, p) => sum + p[0], 0) / points.length,
  points.reduce((sum, p) => sum + p[1], 0) / points.length,
]

export const toDraft = (zone: Zone): ZoneDraft => ({
  key: `saved-${zone.zoneId}`,
  name: zone.name ?? '',
  polygon: (zone.polygon ?? []) as Point[],
  origin: zone.origin ?? 'MANUAL',
})

export const toInput = ({ name, polygon, origin }: ZoneDraft): ZoneInput => ({
  name: name.trim(),
  polygon,
  origin,
})

const bounds = (points: Point[]) => {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
}

/** 두 구역을 감싼 네모가 절반 넘게 겹치는지 */
function sameSpot(a: Point[], b: Point[]) {
  const [p, q] = [bounds(a), bounds(b)]
  const area = (r: ReturnType<typeof bounds>) => (r.right - r.left) * (r.bottom - r.top)
  const both = Math.max(0, Math.min(p.right, q.right) - Math.max(p.left, q.left)) * Math.max(0, Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top))
  return both > (area(p) + area(q) - both) / 2
}

/** 찾은 구역을 뒤에 붙인다. 이미 그린 자리는 빼고, 이름이 겹치면 번호를 붙인다. */
export function addFound(zones: ZoneDraft[], found: ZoneInput[]): ZoneDraft[] {
  const next = [...zones]
  for (const z of found) {
    const polygon = z.polygon as Point[]
    if (zones.some((old) => sameSpot(old.polygon, polygon))) continue
    let name = z.name
    for (let n = 2; next.some((o) => o.name === name); n++) name = `${z.name.replace(/ \d+$/, '')} ${n}`
    next.push({ key: crypto.randomUUID(), name, polygon, origin: 'AUTO' })
  }
  return next
}

/** 구역 그림과 원 그래프가 함께 쓰는 색. 색은 index.css에서 정하고, 여섯을 넘으면 처음부터 다시 쓴다(번호와 이름도 함께 적는다). */
export const zoneColor = (index: number) => `var(--color-zone-${(index % 6) + 1})`
export const OTHER_COLOR = 'var(--color-zone-other)'
