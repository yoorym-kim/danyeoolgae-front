import type { TimelineSpan } from '../types/report'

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
