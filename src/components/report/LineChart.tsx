import { useId, useState, type ReactNode } from 'react'
import { smoothPath, splitRuns } from '../../utils/progress'
import ChartCard, { ValuePill, type ChartPoint } from './ChartCard'

const COLORS = {
  anxiety: 'text-line-anxiety',
  onset: 'text-line-onset',
  /** 홈의 메모지 */
  note: 'text-note-line',
}

interface Props {
  title: ReactNode
  hint: string
  color: keyof typeof COLORS
  points: ChartPoint[]
  /** 세로축 눈금. 위에서 아래로 */
  ticks: number[]
  format: (value: number) => string
}

/** 지표 하나의 변화를 보여 주는 선. 기록이 없는 구간은 점선으로 잇는다. */
export default function LineChart({ title, hint, color, points, ticks, format }: Props) {
  const gradient = useId()
  const [active, setActive] = useState<number>()
  // 칸의 가운데에 점을 둔다. 단위는 그림 크기에 대한 %다.
  const at = points.flatMap((p, i) => (p.value === null ? [] : [{ i, value: p.value, x: ((i + 0.5) / points.length) * 100, y: 100 - (p.value / ticks[0]) * 100 }]))
  const shown = active ?? at.at(-1)?.i
  const current = at.find((p) => p.i === shown)
  const runs = splitRuns(at)

  return (
    <ChartCard title={title} hint={hint} ticks={ticks} format={format} points={points} shown={shown} onShow={setActive} note={color === 'note'}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible fill-none stroke-current ${COLORS[color]}`} strokeLinecap="round">
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.32" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        {runs.map((run, n) => (
          <g key={run[0].i}>
            {run.length > 1 && <path d={`${smoothPath(run)}L${run.at(-1)!.x} 100L${run[0].x} 100Z`} fill={`url(#${gradient})`} stroke="none" />}
            <path d={smoothPath(run)} vectorEffect="non-scaling-stroke" strokeWidth="3" />
            {n > 0 && <path d={`M${runs[n - 1].at(-1)!.x} ${runs[n - 1].at(-1)!.y}L${run[0].x} ${run[0].y}`} vectorEffect="non-scaling-stroke" strokeWidth="2" strokeDasharray="1 6" />}
          </g>
        ))}
      </svg>
      {at.map((p) => (
        <span key={p.i} className={`absolute -translate-1/2 rounded-full border-current ${COLORS[color]} ${p.i === shown ? 'size-4 border-3 border-white! bg-current shadow-md' : 'size-2.5 border-2 bg-white'}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} />
      ))}
      {shown !== undefined && <ValuePill x={((shown + 0.5) / points.length) * 100} top={current?.y ?? 100}>{current ? format(current.value) : '기록 없음'}</ValuePill>}
    </ChartCard>
  )
}
