import type { Metric } from '../../types/report'
import { METRIC_LABEL, metricChange, percent } from '../../utils/report'

const TONE = { up: 'bg-coral-soft', down: 'bg-mint', same: 'bg-plum-soft' }

function Row({ label, value, fill, strong }: { label: string; value: number; fill: string; strong?: boolean }) {
  return (
    <div className={`flex items-center gap-3 text-sm ${strong ? 'font-bold' : 'text-mauve'}`}>
      <span className="w-8 shrink-0">{label}</span>
      <span aria-hidden="true" className="h-3.5 flex-1 rounded-full bg-plum-soft">
        <span className={`block h-full rounded-full ${fill}`} style={{ width: percent(value) }} />
      </span>
      <span className="w-11 shrink-0 text-right">{percent(value)}</span>
    </div>
  )
}

/** 지표마다 평소와 이번을 나란히 두고, 차이를 글로 먼저 적는다. */
export default function MetricBars({ metrics }: { metrics: Metric[] }) {
  return (
    <ul className="divide-y divide-line">
      {metrics.map((m) => {
        const change = metricChange(m)
        return (
          <li key={m.name} className="space-y-2 py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="font-semibold">{METRIC_LABEL[m.name] ?? m.name}</span>
              {change && (
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${TONE[change.tone]}`}>
                  <span aria-hidden="true">{change.symbol} </span>
                  {change.text}
                </span>
              )}
            </div>
            {m.baseline !== null && <Row label="평소" value={m.baseline} fill="bg-edge/60" />}
            <Row label="이번" value={m.value} fill="bg-coral" strong />
          </li>
        )
      })}
    </ul>
  )
}
