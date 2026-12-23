import type { SummaryTimings, TimelineSpan } from '../../types/report'
import { clock, duration } from '../../utils/report'
import { KINDS, timelineTotals } from '../../utils/timeline'
import Icon from '../common/Icon'

/** 외출 내내 어떻게 지냈는지 한 줄 띠로 보여 준다. 비어 있는 곳은 화면에 보이지 않은 시간이다. */
export default function Timeline({ spans, durationSec, timings }: { spans: TimelineSpan[]; durationSec: number; timings?: SummaryTimings }) {
  const at = (sec: number) => `${Math.min((sec / durationSec) * 100, 100)}%`
  const marks = [
    { icon: 'bell' as const, label: '불안 신호 시작', sec: timings?.anxietyOnsetSec, row: 'top-0' },
    { icon: 'moon' as const, label: '안정 시작', sec: timings?.calmAfterSec, row: 'top-7' },
  ].flatMap(({ sec, ...m }) => (sec == null ? [] : [{ ...m, sec }]))
  const totals = timelineTotals(spans)

  return (
    <div className="space-y-3">
      <div aria-hidden="true">
        {marks.length > 0 && (
          <div className="relative h-15">
            {marks.map((m) => {
              const late = m.sec > durationSec / 2 // 오른쪽 끝에서 글자가 잘리지 않게 왼쪽으로 붙인다
              return (
                <span key={m.label} className={`absolute flex items-center gap-1 whitespace-nowrap text-xs font-bold ${m.row} ${late ? '-translate-x-full flex-row-reverse border-r-2 pr-1.5' : 'border-l-2 pl-1.5'} border-ink`} style={{ left: at(m.sec), bottom: 0, alignItems: 'flex-start' }}>
                  <Icon name={m.icon} className="size-4.5" />
                  {m.label}
                </span>
              )
            })}
          </div>
        )}
        <div className="relative h-11 overflow-hidden pixel-clip bg-line/60">
          {spans.map((s) => (
            <span key={`${s.kind}-${s.startSec}`} className={`absolute inset-y-0 ${KINDS[s.kind].fill}`} style={{ left: at(s.startSec), width: at(s.endSec - s.startSec) }} />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-muted">
          {[0, 0.5, 1].map((r) => <span key={r}>{clock(durationSec * r)}</span>)}
        </div>
      </div>
      <ul aria-label="상태마다 보낸 시간" className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {totals.map(({ kind, seconds }) => (
          <li key={kind} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-4 pixel-clip-sm ${KINDS[kind].fill}`} />
            {KINDS[kind].label} <b>{duration(seconds)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
