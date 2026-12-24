import { useState } from 'react'
import { percent } from '../../utils/report'
import ChartCard, { ValuePill, type ChartPoint } from './ChartCard'

interface Props {
  title: string
  hint: string
  points: ChartPoint[]
  /** 세로축 끝. 비율이면 1 */
  max?: number
  format?: (value: number) => string
  /** 짙은 칸과 나머지 칸의 색 */
  colors?: [string, string]
}

/** 구간마다의 값을 기둥으로 보여 준다. 기록이 없는 구간은 비워 두고, 0은 낮은 턱으로 남긴다. */
export default function ColumnChart({ title, hint, points, max = 1, format = percent, colors = ['bg-line-stable', 'bg-act-rest/60'] }: Props) {
  const [active, setActive] = useState<number>()
  const shown = active ?? points.findLastIndex((p) => p.value !== null)
  const current = points[shown]?.value
  return (
    <ChartCard title={title} hint={hint} ticks={[max, max / 2, 0]} format={format} points={points} shown={shown} onShow={setActive}>
      <div className="absolute inset-0 flex items-end">
        {points.map((p, i) => (
          <div key={p.label} className="flex h-full flex-1 items-end justify-center px-0.5">
            {p.value !== null && <span className={`w-full max-w-7 rounded-t-lg transition-colors ${colors[i === shown ? 0 : 1]}`} style={{ height: `max(4px, ${(p.value / max) * 100}%)` }} />}
          </div>
        ))}
      </div>
      {points[shown] && <ValuePill x={((shown + 0.5) / points.length) * 100} top={100 - ((current ?? 0) / max) * 100}>{current == null ? '기록 없음' : format(current)}</ValuePill>}
    </ChartCard>
  )
}
