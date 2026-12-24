import type { SummaryTimings, TimelineSpan, UnseenSpan } from '../../types/report'
import { clock, duration } from '../../utils/report'
import { KINDS, timelineTotals } from '../../utils/timeline'

/** 외출 내내 어떻게 지냈는지 행동마다 한 줄씩 보여 준다. 보이다가 안 보인 시간은 빗금으로 마지막 줄에 둔다. habit은 숨는 곳에 있던 시간을 쉰 것으로 보지 않는 고양이의 기록 */
export default function Timeline({ spans, unseen, durationSec, timings, habit = false }: { spans: TimelineSpan[]; unseen: UnseenSpan[]; durationSec: number; timings?: SummaryTimings; habit?: boolean }) {
  const at = (sec: number) => `${Math.min((sec / durationSec) * 100, 100)}%`
  const marks = [
    { label: '불안 신호 시작', sec: timings?.anxietyOnsetSec },
    { label: '안정 시작', sec: timings?.calmAfterSec },
  ].flatMap(({ sec, label }) => (sec == null ? [] : [{ label, sec }]))
  // 두 표시가 겹치지 않게 한 줄씩 차지한다.
  const top = marks.length * 1.75
  const totals = timelineTotals(spans)

  return (
    <div className="grid grid-cols-[5.25rem_1fr] gap-x-2">
      <ul aria-label="상태마다 보낸 시간" className="space-y-2" style={{ paddingTop: `${top}rem` }}>
        {totals.map(({ kind, seconds }) => (
          <li key={kind} className="flex h-10 flex-col justify-center text-[0.8125rem] leading-tight">
            <span className="font-semibold">{habit && kind === 'WAIT' ? '숨거나 기다림' : KINDS[kind].label}</span>
            <span className="text-xs text-muted">{duration(seconds)}</span>
          </li>
        ))}
        {unseen.length > 0 && (
          <li className="flex h-10 flex-col justify-center text-[0.8125rem] leading-tight">
            <span className="font-semibold">안 보임</span>
            <span className="text-xs text-muted">{duration(unseen.reduce((sum, s) => sum + s.endSec - s.startSec, 0))}</span>
          </li>
        )}
      </ul>
      <div aria-hidden="true" className="relative" style={{ paddingTop: `${top}rem` }}>
        <div className="relative space-y-2">
          {[0, 50, 100].map((x) => <span key={x} className="absolute inset-y-0 w-px bg-line" style={{ left: `${x}%` }} />)}
          {totals.map(({ kind }) => (
            <div key={kind} className="relative flex h-10 items-center">
              <span className="absolute inset-x-0 h-6 rounded-full bg-violet/8" />
              {spans.filter((s) => s.kind === kind).map((s) => (
                <span key={s.startSec} className={`absolute h-7 min-w-1 rounded-lg ring-1 ring-white/80 ${KINDS[kind].fill}`} style={{ left: at(s.startSec), width: at(s.endSec - s.startSec) }} />
              ))}
            </div>
          ))}
          {unseen.length > 0 && (
            <div className="relative flex h-10 items-center">
              <span className="absolute inset-x-0 h-6 rounded-full bg-violet/8" />
              {unseen.map((s) => (
                <span key={s.startSec} className="hatch absolute h-7 min-w-1 rounded-lg" style={{ left: at(s.startSec), width: at(s.endSec - s.startSec) }} />
              ))}
            </div>
          )}
        </div>
        {marks.map((m, i) => {
          const late = m.sec > durationSec / 2 // 오른쪽 끝에서 글자가 잘리지 않게 왼쪽으로 붙인다
          return (
            <span key={m.label} className={`absolute bottom-6 border-dashed border-ink ${late ? '-translate-x-full border-r-[1.5px]' : 'border-l-[1.5px]'}`} style={{ left: at(m.sec), top: `${i * 1.75}rem` }}>
              <span className={`block rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-white ${late ? 'rounded-br-none' : 'rounded-bl-none'}`}>{m.label}</span>
            </span>
          )
        })}
        <div className="mt-2 flex h-4 justify-between text-xs leading-none text-muted">
          {[0, 0.5, 1].map((r) => <span key={r}>{clock(durationSec * r)}</span>)}
        </div>
      </div>
    </div>
  )
}
