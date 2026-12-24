import type { Views } from '../../types/report'
import { evenMax, shortDate } from '../../utils/progress'
import ColumnChart from './ColumnChart'

/** 함께하는 사람들이 리포트의 영상을 얼마나 자주 다시 보는지. 한 번도 보지 않았으면 그리지 않는다. */
export default function ViewStats({ keys, points }: { keys: string[]; points: Views['points'] }) {
  if (!points.length) return null
  const byDate = new Map(points.map((p) => [p.date, p.count]))
  const rows = keys.map((key) => ({ label: shortDate(key), value: byDate.get(key) ?? 0 }))
  const times = (n: number) => `${n}번`
  return (
    <section aria-label="영상을 다시 본 횟수">
      <ColumnChart
        title="영상을 다시 본 횟수"
        hint="함께하는 사람들이 리포트에서 영상을 재생한 횟수예요. 30분 안에 다시 본 것은 한 번으로 세요."
        max={evenMax(Math.max(...rows.map((r) => r.value)))}
        format={times}
        colors={['bg-violet', 'bg-act-wait/60']}
        points={rows}
      />
      <ul className="sr-only">
        {rows.map((r) => <li key={r.label}>{r.label} {times(r.value)}</li>)}
      </ul>
    </section>
  )
}
