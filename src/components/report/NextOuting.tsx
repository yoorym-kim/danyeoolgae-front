import type { Recommendation } from '../../types/report'
import Icon from '../common/Icon'

/** 결과를 읽고 난 뒤 할 일. 기록 카드와 헷갈리지 않게 색과 모양을 다르게 한다. */
export default function NextOuting({ items }: { items: Recommendation[] }) {
  return (
    <section className="rounded-4xl border-2 border-dashed border-coral bg-coral-soft p-6">
      <h2 className="flex items-center gap-2 font-display text-xl">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-coral"><Icon name="walk" className="size-6" /></span>
        다음 외출 제안
      </h2>
      <ul className="mt-4 space-y-4">
        {items.map((r) => (
          <li key={r.type} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            {r.plannedMinutes !== undefined && (
              <p className="shrink-0">
                <span className="block text-xs font-medium text-mauve">제안하는 외출 시간</span>
                <span className="font-display text-4xl">{r.plannedMinutes}<span className="text-xl">분</span></span>
              </p>
            )}
            <p className="text-lg font-medium">{r.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
