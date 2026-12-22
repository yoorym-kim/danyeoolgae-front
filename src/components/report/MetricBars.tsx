import type { Metric } from '../../types/report'
import { METRIC_LABEL, percent } from '../../utils/report'

/** 막대는 이번 값, 세로선은 평소 값. 숫자를 글자로도 적는다. */
export default function MetricBars({ metrics }: { metrics: Metric[] }) {
  return (
    <ul className="space-y-3">
      {metrics.map((m) => (
        <li key={m.name} className="space-y-1">
          <div className="text-sm font-medium">{METRIC_LABEL[m.name] ?? m.name}</div>
          <div aria-hidden="true" className="relative h-3 bg-gray-100">
            <div className="h-full rounded-r bg-amber-600" style={{ width: percent(m.value) }} />
            {m.baseline !== null && (
              <div className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-gray-900 ring-1 ring-white" style={{ left: percent(m.baseline) }} />
            )}
          </div>
          <div className="text-xs text-gray-600">
            이번 {percent(m.value)} · {m.baseline === null ? '평소 값은 아직 없어요' : `평소 ${percent(m.baseline)}`}
          </div>
        </li>
      ))}
    </ul>
  )
}
