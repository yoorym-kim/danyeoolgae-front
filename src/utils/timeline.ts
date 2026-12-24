import type { TimelineSpan, UnseenSpan } from '../types/report'

/** 불안에 가까운 행동부터 위에서 아래로 놓는 순서 */
export const KINDS: Record<TimelineSpan['kind'], { label: string; fill: string }> = {
  PACING: { label: '서성임', fill: 'bg-act-pacing' },
  WAIT: { label: '서서 기다림', fill: 'bg-act-wait' },
  MOVE: { label: '돌아다님', fill: 'bg-act-move' },
  REST: { label: '편안히 쉼', fill: 'bg-act-rest' },
}

/** 상태마다 보낸 시간. 없는 상태는 뺀다. */
export function timelineTotals(spans: TimelineSpan[]) {
  return (Object.keys(KINDS) as TimelineSpan['kind'][])
    .map((kind) => ({ kind, seconds: spans.reduce((sum, s) => sum + (s.kind === kind ? s.endSec - s.startSec : 0), 0) }))
    .filter((t) => t.seconds > 0)
}

/** 안 보인 시간을 마지막으로 보인 곳마다 더해 긴 순서로. zone이 null이면 지정한 구역 밖이다. */
export function unseenPlaces(spans: UnseenSpan[]) {
  const places = new Map<string | null, number>()
  for (const s of spans) places.set(s.lastZone, (places.get(s.lastZone) ?? 0) + s.endSec - s.startSec)
  return [...places].map(([zone, seconds]) => ({ zone, seconds })).sort((a, b) => b.seconds - a.seconds)
}
