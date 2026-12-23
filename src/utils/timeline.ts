import type { TimelineSpan } from '../types/report'

// 색만으로 구분하지 않게 서성임과 서 있음에는 무늬를 넣는다(index.css).
export const KINDS: Record<TimelineSpan['kind'], { label: string; fill: string }> = {
  REST: { label: '편안히 쉼', fill: 'bg-mint' },
  MOVE: { label: '돌아다님', fill: 'bg-edge' },
  WAIT: { label: '서 있거나 문 앞에서 기다림', fill: 'fill-dots' },
  PACING: { label: '서성임', fill: 'fill-stripes' },
}

/** 상태마다 보낸 시간. 없는 상태는 뺀다. */
export function timelineTotals(spans: TimelineSpan[]) {
  return (Object.keys(KINDS) as TimelineSpan['kind'][])
    .map((kind) => ({ kind, seconds: spans.reduce((sum, s) => sum + (s.kind === kind ? s.endSec - s.startSec : 0), 0) }))
    .filter((t) => t.seconds > 0)
}
