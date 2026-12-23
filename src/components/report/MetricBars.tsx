import type { Metric, MetricName } from '../../types/report'
import { METRIC_LABEL, metricChange, percent } from '../../utils/report'
import Icon, { type IconName } from '../common/Icon'

const TONE = { up: 'bg-peach-soft', down: 'bg-mint', same: 'bg-lavender-soft' }
const ICON: Record<MetricName, IconName> = { calmDelay: 'moon', onsetEarliness: 'bell', doorZoneRatio: 'door', pacingScore: 'pet' }

/** 지표마다 편안함에서 불안까지의 눈금 위에 평소와 이번 자리를 찍는다. 차이는 글로도 적는다. */
export default function MetricBars({ metrics }: { metrics: Metric[] }) {
  return (
    <ul className="divide-y-2 divide-dashed divide-line">
      {metrics.map((m) => {
        const change = metricChange(m)
        return (
          <li key={m.name} className="flex gap-4 py-5 first:pt-0 last:pb-0">
            <span className="flex size-11 shrink-0 items-center justify-center pixel-clip bg-lavender-soft text-grape"><Icon name={ICON[m.name] ?? 'trend'} /></span>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="font-semibold">{METRIC_LABEL[m.name] ?? m.name}</span>
                {change && (
                  <span className={`pixel-clip-sm px-3 py-1 text-xs font-bold ${TONE[change.tone]}`}>
                    <span aria-hidden="true">{change.symbol} </span>
                    {change.text}
                  </span>
                )}
              </div>
              <div aria-hidden="true" className="mx-2.5 pt-2">
                <div className="mood-scale relative h-3">
                  {m.baseline !== null && <span className="absolute top-1/2 size-4.5 -translate-1/2 border-3 border-edge bg-white" style={{ left: percent(m.baseline) }} />}
                  <span className="absolute top-1/2 h-7 w-3 -translate-1/2 bg-ink ring-2 ring-white" style={{ left: percent(m.value) }} />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span aria-hidden="true">편안</span>
                <span className="flex flex-wrap justify-center gap-x-4 text-sm">
                  {m.baseline !== null && <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 border-2 border-edge bg-white" />평소 {percent(m.baseline)}</span>}
                  <span className="flex items-center gap-1.5 font-bold text-ink"><span aria-hidden="true" className="h-3.5 w-1.5 bg-ink" />이번 {percent(m.value)}</span>
                </span>
                <span aria-hidden="true">불안</span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
