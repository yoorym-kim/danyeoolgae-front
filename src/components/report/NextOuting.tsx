import type { Recommendation } from '../../types/report'
import Character from '../common/Character'

/** 결과를 읽고 난 뒤 할 일. 결과 상자와 헷갈리지 않게 색을 다르게 한다. */
export default function NextOuting({ items }: { items: Pick<Recommendation, 'type' | 'plannedMinutes' | 'text'>[] }) {
  return (
    <section className="card flex items-center justify-between gap-4 bg-calm/75 p-5.5 lg:px-10">
      <div className="min-w-0 space-y-2">
        <h2 className="heading">다음 외출 제안</h2>
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.type}>
              {r.plannedMinutes !== undefined && (
                <p className="font-display text-4xl"><span className="sr-only">제안하는 외출 시간 </span>{r.plannedMinutes}<span className="text-xl">분</span></p>
              )}
              <p className="font-medium">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Character name="nap" className="w-32 sm:w-44" />
    </section>
  )
}
