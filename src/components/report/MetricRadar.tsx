import type { Metric } from '../../types/report'
import { METRIC_LABEL, METRIC_SHORT, metricChange } from '../../utils/report'

const W = 344
const H = 270
const R = 82
const score = (ratio: number) => Math.round(Math.min(Math.max(ratio, 0), 1) * 100)

const tone = (worse: boolean | null) => (worse === null ? 'bg-lilac text-ink' : worse ? 'bg-anxious text-anxious-ink' : 'bg-calm text-calm-ink')

/** 지표를 축마다 하나씩 놓고 평소와 이번의 모양을 겹친다. 강아지는 바깥쪽일수록 불안 쪽이고, 값과 차이는 글로도 적는다. */
export default function MetricRadar({ metrics }: { metrics: Metric[] }) {
  const axes = metrics.map((m, i) => {
    const angle = (i / metrics.length) * 2 * Math.PI
    return { ...m, x: Math.sin(angle), y: -Math.cos(angle) }
  })
  const point = (a: (typeof axes)[number], ratio: number) => [W / 2 + (a.x * R * score(ratio)) / 100, H / 2 + (a.y * R * score(ratio)) / 100]
  const shape = (pick: (m: Metric) => number) => axes.map((a) => point(a, pick(a)).join()).join(' ')
  const hasBaseline = metrics.every((m) => m.baseline !== null)

  return (
    <div className="space-y-4">
      <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full max-w-96">
        <circle cx={W / 2} cy={H / 2} r={R} className="fill-white stroke-line" />
        {[0.25, 0.5, 0.75].map((r) => <circle key={r} cx={W / 2} cy={H / 2} r={R * r} className="fill-none stroke-line" />)}
        {axes.map((a) => <line key={a.name} x1={W / 2} y1={H / 2} x2={W / 2 + a.x * R} y2={H / 2 + a.y * R} className="stroke-line" />)}
        {hasBaseline && <polygon points={shape((m) => m.baseline!)} strokeDasharray="4 4" strokeLinejoin="round" className="fill-muted/15 stroke-muted stroke-2" />}
        <polygon points={shape((m) => m.value)} strokeLinejoin="round" className="fill-act-pacing/30 stroke-[#db6a5c] stroke-[2.5]" />
        {axes.map((a) => {
          const [cx, cy] = point(a, a.value)
          return <circle key={a.name} cx={cx} cy={cy} r="5" className="fill-[#db6a5c] stroke-white stroke-2" />
        })}
        {axes.map((a) => {
          const side = Math.abs(a.x) > 0.5
          const anchor = side ? (a.x > 0 ? 'start' : 'end') : 'middle'
          const x = W / 2 + a.x * (R + 9)
          const y = side ? H / 2 + a.y * R - 4 : H / 2 + a.y * (R + 14) + (a.y < 0 ? -14 : 8)
          return (
            <text key={a.name} x={x} y={y} textAnchor={anchor} className="fill-ink text-[13px] font-bold">
              {METRIC_SHORT[a.name] ?? a.name}
              <tspan x={x} dy="17" className="fill-muted text-xs font-semibold">{score(a.value)}{a.baseline !== null && ` · 평소 ${score(a.baseline)}`}</tspan>
            </text>
          )
        })}
      </svg>
      {hasBaseline && (
        <p aria-hidden="true" className="flex justify-center gap-4 text-[0.8125rem] font-semibold">
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-3 border-[#db6a5c]" />이번</span>
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-muted" />평소</span>
        </p>
      )}
      <ul className="divide-y divide-line text-sm">
        {metrics.map((m) => {
          const change = metricChange(m)
          return (
            <li key={m.name} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 last:pb-0">
              <span className="font-medium">{METRIC_LABEL[m.name] ?? m.name}</span>
              <span className="ml-auto text-muted"><b className="text-base text-ink">{score(m.value)}</b>점{m.baseline !== null && ` · 평소 ${score(m.baseline)}점`}</span>
              {change && <span className={`tag ${tone(change.worse)}`}><span aria-hidden="true">{change.symbol}</span>{change.text}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
