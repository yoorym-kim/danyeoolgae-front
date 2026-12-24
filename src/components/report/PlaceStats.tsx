import type { Place } from '../../types/report'
import { shortDate } from '../../utils/progress'
import { duration, percent } from '../../utils/report'

interface Props {
  places: Place[]
  /** 표의 날짜 칸이 뜻하는 것 */
  period: string
}

/** 자주 있는 장소. 순위는 막대로, 기간별 변화는 칸이 짙을수록 오래 머문 표로 보여 준다. */
export default function PlaceStats({ places, period }: Props) {
  if (!places.length) {
    return (
      <section className="card space-y-1 p-5.5">
        <h2 className="heading">자주 있는 장소</h2>
        <p className="text-sm text-muted">이 기간에는 지정한 구역에 머문 기록이 없어요.</p>
      </section>
    )
  }
  return (
    <section className="card space-y-5 p-5.5">
      <div className="space-y-0.5">
        <h2 className="heading">자주 있는 장소</h2>
        <p className="text-[0.8125rem] font-medium text-muted">지정한 구역에 머문 시간이 영상 길이에서 차지한 비율이에요.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <ol className="space-y-3.5">
          {places.map((p, i) => (
            <li key={p.zone} className="space-y-1.5 text-sm">
              <p className="flex items-baseline gap-2">
                <span className="w-4 shrink-0 font-display text-muted">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{p.zone}</span>
                <span className="shrink-0 text-muted">{duration(p.seconds)} · <b className="text-ink">{percent(p.ratio)}</b></span>
              </p>
              <span aria-hidden="true" className="ml-6 block h-2 overflow-hidden rounded-full bg-lilac">
                <span className="block h-full rounded-full bg-violet" style={{ width: `${Math.min(p.ratio, 1) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
        <div className="overflow-x-auto">
          <table className="w-full table-fixed border-separate border-spacing-1 text-center text-xs">
            <caption className="mb-1 text-left text-[0.8125rem] font-medium text-muted">{period} 기준. 짙을수록 오래 머물렀어요(%)</caption>
            <thead>
              <tr>
                <th scope="col" className="w-16"><span className="sr-only">장소</span></th>
                {places[0].points.map((q) => <th key={q.date} scope="col" className="min-w-8 font-medium text-muted">{shortDate(q.date)}</th>)}
              </tr>
            </thead>
            <tbody>
              {places.map((p) => (
                <tr key={p.zone}>
                  <th scope="row" className="truncate text-left font-semibold">{p.zone}</th>
                  {p.points.map((q) => (
                    <td key={q.date} className="relative h-8 overflow-hidden rounded-lg bg-lilac/60 font-semibold">
                      <span aria-hidden="true" className="absolute inset-0 bg-violet" style={{ opacity: Math.min(q.ratio, 1) * 0.55 }} />
                      <span className="relative">{Math.round(q.ratio * 100)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
